import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia} from '@remotion/renderer';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {inputs} from './inputs.mjs';
import {mathSvg} from './math.mjs';
const requested=inputs(...process.argv.slice(2));
const lesson=JSON.parse(await readFile(`lessons/${requested.slug}/lesson.json`,'utf8'));
const started=Date.now();
const serveUrl=await bundle({entryPoint:'engine/index.jsx'});
await mkdir('out',{recursive:true});
const outputs=[];
for(const format of requested.formats){
  const scenes=lesson.formats?.[format];
  if(lesson.formats && !scenes)throw Error(`Missing ${format} script`);
  const ready=scenes?.map(scene=>({...scene,actions:scene.actions.map(a=>({...a,...(a.tex?{math:mathSvg(a.tex)}:{})}))}));
  const inputProps={lesson:ready?{title:lesson.title,scenes:ready}:lesson,format,durationInFrames:ready?.reduce((sum,s)=>sum+Math.round(s.seconds*30),0)};
  const composition=await selectComposition({serveUrl,id:'Board',inputProps});
  const name=`${requested.slug}-${format}.mp4`;
  await renderMedia({serveUrl,composition,codec:'h264',inputProps,outputLocation:`out/${name}`,scale:requested.quality==='draft'?.5:1,concurrency:2});
  outputs.push(name);
}
const metrics={...requested,outputs,renderMinutes:Number(((Date.now()-started)/60000).toFixed(2))};
await writeFile('out/render-metrics.json',JSON.stringify(metrics,null,2)+'\n');
console.log(metrics);
