import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia} from '@remotion/renderer';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chunkFolder} from './chunk-blueprint.mjs';
import {reviewChunks,selectChunkScenes} from './chunk-review.mjs';
import {inputs} from './inputs.mjs';
import {mathSvg} from './math.mjs';
import {captions} from './captions.mjs';
import {validateLesson} from './validate.mjs';
import {finalGate} from './final-gate.mjs';
import {runVisualReview} from './visual-review.mjs';
import {gateFromFiles,preRenderCheck,parseScript,lessonWords} from './script-gate.mjs';
import {checkSync,buildAlignment} from './sync-check.mjs';
import {planMotion} from './motion-plan.mjs';
import {checkVoice,loadCatalog} from './voice-gate.mjs';
import {blueprintGate,checkBlueprintCommitOrder,checkBlueprintCoverage,requiresBlueprint} from './blueprint-gate.mjs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,rm} from 'node:fs/promises';

const browser=process.env.CHROME_BIN?{browserExecutable:process.env.CHROME_BIN,chromiumOptions:{gl:'swangle',disableWebSecurity:false}}:{chromiumOptions:{gl:'swangle'}};
const requested=inputs(...process.argv.slice(2));
if(requested.quality==="final"&&requested.slug!=="smoke")await finalGate(requested.slug,requested.formats);
const lesson=JSON.parse(await readFile(`lessons/${requested.slug}/lesson.json`,'utf8'));
if(lesson.archivedPreRound3)throw Error(`${requested.slug} is archived pre-round-3; rebuild before rendering`);
if(requested.slug!=="smoke"){
  validateLesson(lesson,requested.slug);
  const vr=await runVisualReview(lesson,{requireEnacts:!lesson.gateExempt&&lesson.syncVersion>=3});
  await mkdir("out",{recursive:true});
  await writeFile(`out/${requested.slug}-visual-review.json`,JSON.stringify(vr,null,1));
  if(vr.errors.length&&!lesson.gateExempt)throw Error(`Visual review failed before render:\n- ${vr.errors.join("\n- ")}`);
  if(requiresBlueprint(requested.slug,lesson)){
    const bpStage=requested.chunk?'plan':requested.quality==='final'?'final':'build';
    const bpRes=blueprintGate(requested.slug,requested.formats,'lessons',{stage:bpStage,skipReport:requested.quality!=='final'});
    if(bpRes.errors.length)throw Error(`Blueprint gate failed (${bpStage}):\n- ${bpRes.errors.join('\n- ')}`);
    console.log('blueprint gate ok',requested.slug,bpStage,JSON.stringify(bpRes.summary.formats));
  }
}
if(requested.slug!=="smoke"&&!lesson.gateExempt&&!lesson.archivedLegacyVoice){
  const hist=JSON.parse(await readFile('lessons/HISTORY.json','utf8')).filter(x=>x!==requested.slug);
  let prev=null;for(const h of hist.reverse()){try{prev=JSON.parse(await readFile(`lessons/${h}/lesson.json`,'utf8')).voice;if(prev)break;}catch{}}
  const vg=checkVoice(lesson,await loadCatalog(),{previousVoice:prev});vg.warnings.forEach(w=>console.warn('voice warning:',w));
  if(vg.errors.length)throw Error(`Voice gate failed:\n- ${vg.errors.join('\n- ')}`);
}
const started=Date.now();
await mkdir('out',{recursive:true});
const outputs=[];
const tracks={};
const providers={};
const voiceStats={};
const gateInfo={};

for(const format of requested.formats){
  let scenes=lesson.formats?.[format];
  let chunkSpec;
  if(requested.chunk){
    if(!lesson.blueprintVersion || lesson.blueprintVersion < 2 || lesson.gateExempt)throw Error('Chunk previews require a v2 teaching lesson');
    reviewChunks('lessons',requested.slug,format,scenes,{before:requested.chunk});
    const dir=chunkFolder('lessons',requested.slug,format);
    const chunkFile=JSON.parse(await readFile(join(dir,`${requested.chunk}.json`),'utf8'));
    chunkSpec=JSON.parse(await readFile(join(dir,'CHUNKS.json'),'utf8')).chunks.find(c=>c.id===requested.chunk);
    scenes=selectChunkScenes(scenes,chunkFile.beats);
    const order=checkBlueprintCommitOrder(requested.slug,[format]);
    const coverage=checkBlueprintCoverage({version:2,beats:chunkFile.beats},{...lesson,formats:{[format]:scenes}},format);
    const issues=[...order.errors,...(Array.isArray(coverage)?coverage:coverage.errors)];
    if(issues.length)throw Error(`Chunk source preflight failed (${requested.chunk}):\n- ${issues.join('\n- ')}`);
  }
  if(lesson.formats && !scenes)throw Error(`Missing ${format} script`);
  if(!scenes)continue;
  const temp=await mkdtemp(join(tmpdir(),"salty-"));
  try {
    const src=join(temp,"src.json"),dest=join(temp,"ready.json");
    const gated=requested.slug!=="smoke"&&!lesson.gateExempt;
    console.log(`voice for ${format}: ${lesson.voice??"(default)"}`);
    if(gated){ // stage 1, before any TTS call: the whole input script must be present word for word
      let md;try{md=await readFile(`lessons/${requested.slug}/SCRIPT${format==="teaser"?".teaser":""}.md`,'utf8');}catch{throw Error(`Render prohibited: lessons/${requested.slug}/SCRIPT${format==="teaser"?".teaser":""}.md (verbatim input script) is missing`);}
      if (chunkSpec) {
        const {start,end}=chunkSpec.scriptSpan;
        const selected=md.split(/\r?\n/).slice(start-1,end).join('\n');
        if (parseScript(selected).words.join(' ') !== lessonWords(scenes).join(' ')) throw Error('Chunk narration differs from the planned final script span');
      }
      const pre=chunkSpec ? {errors:[]} : preRenderCheck({format,scriptMd:md,scenes});
      if(pre.errors.length)throw Error(`Script gate failed before render:\n- ${pre.errors.join('\n- ')}`);
    }
    await writeFile(src,JSON.stringify(scenes));
    execFileSync(
      "python3",
      ["scripts/voice.py",src,dest,requested.slug,format,lesson.voice??"",lesson.ttsModel??""],
      {stdio:"inherit",timeout:4200000}
    );
    const parsed=JSON.parse(await readFile(dest,"utf8"));
    tracks[format]=parsed.scenes??parsed;
    if(gated){ // stage 2, after TTS and before the expensive video render: duration, concept/step minimums, words per minute
      if(!chunkSpec) gateInfo[format]=await gateFromFiles(requested.slug,format,scenes.map((s,i)=>({...s,...{}})),tracks[format]);
      console.log('length gate',format,gateInfo[format]);
      const al=buildAlignment(format,tracks[format]);
      await writeFile(`out/${requested.slug}-${format}-alignment.json`,JSON.stringify(al));
      const sync=checkSync(al,{final:requested.quality==='final',requireBound:lesson.syncVersion>=3});
      await writeFile(`out/${requested.slug}-${format}-sync-report.json`,JSON.stringify(sync.report,null,1));
      if(sync.errors.length)throw Error(`Sync check failed for ${format}:\n- ${sync.errors.join('\n- ')}`);
      console.log('sync ok',format,sync.report.length,'checks');
    }
    if(gated||requested.slug!=='smoke'){
      const mp=planMotion(tracks[format]);
      await writeFile(`out/${requested.slug}-${format}-motion-report.json`,JSON.stringify(mp.report,null,1));
      if(mp.errors.length&&!lesson.gateExempt)throw Error(`Motion plan failed for ${format}:\n- ${mp.errors.join('\n- ')}`);
      console.log('motion energy',format,`score=${mp.report.avgEnergyScore}/100`,`kineticWords=${mp.report.kineticWordsTotal}`,`maxStill=${mp.report.longestStillnessSec}s`,mp.report.impactsKept,'impacts,',mp.report.pulses,'pulses');
    }
    if(parsed.voiceStats)voiceStats[format]=parsed.voiceStats;
    providers[format]=[...new Set(tracks[format].flatMap(s=>s.providers))];
    for(const scene of tracks[format]) for(const a of scene.actions){
      const impactSound = a.impact==="mistake"||a.color==="rose" ? "wrong" : (a.impact==="reveal"||a.impact===true||a.pop) ? "hit" : null;
      const defaultSound = impactSound ?? ({write:"write",math:"stroke",equation:"stroke",cross:"wrong",cancel:"stroke",swap:"paper",pointer:"paper",arrow:"paper"}[a.kind]);
      const sound = a.sfx === "none" ? null : (a.sfx ?? defaultSound);
      if(sound) a.audio = `sfx/${sound}.wav`;
    }
  } finally {await rm(temp,{force:true,recursive:true});}
}

const serveUrl=await bundle({entryPoint:"engine/index.jsx"});
for(const format of requested.formats){
  const scenes=tracks[format];
  if(lesson.formats && !scenes)throw Error(`Missing ${format} script`);
  const ready=scenes?.map(scene=>({...scene,actions:scene.actions.map(a=>({...a,...(a.tex?{math:mathSvg(a.tex)}:{})}))}));
  const inputProps={lesson:ready?{title:lesson.title,theme:lesson.theme??'light',accent:lesson.accent??null,scenes:ready}:lesson,format,durationInFrames:ready?.reduce((sum,s)=>sum+Math.round(s.seconds*30),0)};
  const composition=await selectComposition({serveUrl,id:'Board',inputProps,...browser});
  const name=`${requested.slug}-${format}.mp4`;
  const silent=`out/silent-${name}`;
  const has3d=(ready??[]).some(s=>(s.actions??[]).some(a=>a.kind==='scene3d'));
  const cores=(await import('node:os')).availableParallelism();
  const conc=Math.max(1,Number(process.env.SALTY_CONCURRENCY)||Math.min(has3d?2:4,cores));
  const renderBrowser=has3d?browser:(process.env.CHROME_BIN?{browserExecutable:process.env.CHROME_BIN}:{});
  if(!process.env.SALTY_SKIP_VIDEO)await renderMedia({serveUrl,composition,codec:'h264',inputProps,...renderBrowser,outputLocation:ready?silent:`out/${name}`,scale:requested.quality==='draft'?.5:1,concurrency:conc});
  outputs.push(name);
  if(ready){ // G7: the soundtrack is built and measured outside Remotion, then muxed (the picture render carries no audio)
    const plan={slug:requested.slug,format,fps:30,sfx:lesson.sfx??'foley',music:lesson.music??{},scenes:ready.map(({math,...r})=>r)};
    const base=`out/${requested.slug}-${format}`;
    await writeFile(`${base}-mix-plan.json`,JSON.stringify(plan));
    execFileSync('python3',['scripts/mixer.py',`${base}-mix-plan.json`,`${base}-mix.wav`,`${base}-mix-report.json`,'--music-stem',`${base}-music.wav`],{stdio:'inherit'});
    outputs.push(`${requested.slug}-${format}-music.wav`);
    outputs.push(`${requested.slug}-${format}-mix-report.json`);
    if(!process.env.SALTY_SKIP_VIDEO){
      execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i',silent,'-i',`${base}-mix.wav`,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',`out/${name}`]);
      await rm(silent,{force:true});
    }
    if(lesson.music?.enabled!==false){
      const mixTarget=process.env.SALTY_SKIP_VIDEO?`${base}-mix.wav`:`out/${name}`;
      execFileSync('python3',['scripts/check-audio-continuity.py','--music-stem',`${base}-music.wav`,'--mix',mixTarget,'--plan',`${base}-mix-plan.json`,'--out',`${base}-continuity-report.json`],{stdio:'inherit'});
      outputs.push(`${requested.slug}-${format}-continuity-report.json`);
    }
  }
  if(ready){const srt=`${requested.slug}-${format}.srt`;await writeFile(`out/${srt}`,captions(ready));outputs.push(srt);}
  if(ready&&!process.env.SALTY_SKIP_VIDEO){const mp3=`${requested.slug}-${format}.mp3`;execFileSync("ffmpeg",["-nostdin","-v","error","-y","-i",`out/${name}`,"-vn","-c:a","libmp3lame","-b:a","160k",`out/${mp3}`]);outputs.push(mp3);}
}

const metrics={...requested,outputs,providers,voiceStats,gateInfo,renderMinutes:Number(((Date.now()-started)/60000).toFixed(2))};
await writeFile('out/render-metrics.json',JSON.stringify(metrics,null,2)+'\n');
console.log(metrics);
