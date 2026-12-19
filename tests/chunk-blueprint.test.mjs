import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assembleChunks, nextChunk, validateChunkNarration, verifyChunkHistory } from '../scripts/chunk-blueprint.mjs';

const spoken = ['The first concept starts here.', 'The second concept starts here.'];

test('chunk narration rejects drift within a span and omissions between spans', () => {
  const section = (id, start, end, narration) => ({id,scriptSpan:{start,end},beats:[{narration}]});
  const script = '# A title\nFirst thought.\nSecond thought.\nLast thought.';
  const head = section('chunk-01',2,2,'First thought.');
  assert.throws(() => validateChunkNarration(script,[head,section('chunk-02',4,4,'Last thought.')]), /omit spoken words/);
  assert.throws(() => validateChunkNarration(script,[head,section('chunk-02',3,4,'Second idea. Last thought.')]), /chunk-02:.*word 2/);
  assert.throws(() => validateChunkNarration(script,[section('chunk-01',2,8,'First thought.')]), /span exceeds/);
  assert.doesNotThrow(() => validateChunkNarration(script,[head,section('chunk-02',3,4,'Second thought. Last thought.')]));
});

const slug = 'cold-start-fixture';
function fixture(t) {
  const repo = mkdtempSync(join(tmpdir(), 'salty-chunks-'));
  t.after(() => rmSync(repo, {recursive:true, force:true}));
  const path = `lessons/${slug}/blueprint`;
  mkdirSync(join(repo,path),{recursive:true});
  const write = (f,v) => writeFileSync(join(repo,path,f),typeof v === 'string' ? v : JSON.stringify(v));
  const read = (f) => JSON.parse(readFileSync(join(repo,path,f),'utf8'));
  const git = (...args) => execFileSync('git',['-C',repo,...args], {stdio:['ignore','pipe','pipe']});
  git('init','-q'); git('config','user.name','Fixture'); git('config','user.email','fixture@example.invalid');
  const commit = (m) => {git('add','.');git('commit','-qm',m);};
  const chunks = [1,2].map((i) => ({id:`chunk-0${i}`,status:'pending',scriptSpan:{start:i*3,end:i*3+1},durationSeconds:30,musicPlan:{swells:'After the opening line',ducks:'On every narrated phrase',drops:'On the worked answer',keyChanges:'Stay in the same key'},emotionalArc:'Curiosity into clarity',reviewFinding:'Strengthened the semantic handoff.'}));
  const metadata = {version:2, slug, format:'long', title:'Cold resume fixture'};
  const manifest = () => write('CHUNKS.json',{metadata,chunks});
  const add = (index) => {
    const {id} = chunks[index];
    write(`${id}.md`, `## ${id}\n\nShow an object becoming evidence.\n\n### Continuity\n\nCarry over the highlighted shape.\n`);
    write(`${id}.json`, {
      beats:Array.from({length:8}, (_,i)=>({id:`B${String(index*8+i+1).padStart(3,'0')}`,narration:i===0?spoken[index]:''})),
      continuity:Object.fromEntries(['visualLanguage','motifs','palette','onScreen','handoff'].map(k=>[k,'Carry over the highlighted shape.'])),
    });
  };
  writeFileSync(join(repo,path,'..','SCRIPT.md'),`# Fixture\n\n## Concept: First\n${spoken[0]}\n\n## Concept: Second\n${spoken[1]}\n`);
  manifest(); commit('Plan chunk spans');
  return {repo,path,chunks,commit,manifest,read,write,add,assemble:()=>assembleChunks(join(repo,'lessons'),slug,'long')};
}

test('resume uses committed written checkpoint and continuity, then deterministic assembly', (t) => {
  const f = fixture(t);
  f.add(0); f.chunks[0].status='written'; f.manifest(); f.commit('Write first chunk');
  const cold = mkdtempSync(join(tmpdir(),'salty-cold-'));
  t.after(()=>rmSync(cold,{recursive:true,force:true}));
  execFileSync('git',['clone','-q',f.repo,cold]);
  const coldManifest = JSON.parse(readFileSync(join(cold,f.path,'CHUNKS.json'),'utf8'));
  assert.equal(nextChunk(coldManifest).id,'chunk-01');
  assert.equal(nextChunk(coldManifest).status,'written');
  assert.match(readFileSync(join(cold,f.path,'chunk-01.md'),'utf8'),/Continuity/);
  assert.throws(f.assemble,/reviewed status/);
  f.chunks[0].status='reviewed'; f.manifest(); f.commit('Cold review first chunk');
  assert.equal(nextChunk(f.read('CHUNKS.json')).id,'chunk-02');
  f.add(1); f.chunks[1].status='written'; f.manifest(); f.commit('Write second chunk');
  f.chunks[1].status='reviewed'; f.manifest(); f.commit('Review second chunk');
  const result = f.assemble();
  verifyChunkHistory(f.repo,f.path,result.sources);
  assert.equal(nextChunk(f.read('CHUNKS.json')),null);
  assert.equal(result.json,f.assemble().json);
  assert.equal(JSON.parse(result.json).beats.length,16);
  const chunk=f.read('chunk-02.json'); chunk.continuity.motifs+=' New callback.'; f.write('chunk-02.json',chunk);
  assert.notEqual(result.json,f.assemble().json);
});

test('chunk history rejects multiple chunks added in one commit', (t) => {
  const f = fixture(t);
  f.add(0); f.add(1); f.chunks.forEach(c=>c.status='reviewed'); f.manifest(); f.commit('Batch both chunks');
  assert.throws(()=>verifyChunkHistory(f.repo,f.path,f.assemble().sources),/separate commit/);
});

test('chunk preview accepts only contiguous, explicitly owned scenes', async () => {
  const {selectChunkScenes}=await import('../scripts/chunk-review.mjs');
  const {inputs}=await import('../scripts/inputs.mjs');
  const beats=[{id:'B001'},{id:'B002'}];
  const scenes=[{beatIds:['B001']},{actions:[{beatId:'B002'}]},{beatIds:['B003']}];
  assert.deepEqual(selectChunkScenes(scenes,beats),scenes.slice(0,2));
  assert.throws(()=>selectChunkScenes([scenes[0],scenes[2],scenes[1]],beats),/contiguous/);
  assert.throws(()=>selectChunkScenes([{beatIds:['B001','B003']},scenes[1]],beats),/multiple chunks/);
  assert.equal(inputs('a-lesson','long','draft','chunk-01').chunk,'chunk-01');
  assert.throws(()=>inputs('a-lesson','long','final','chunk-01'),/draft quality/);
});
