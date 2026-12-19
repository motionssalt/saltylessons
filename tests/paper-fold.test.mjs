import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {lessonWords,parseScript} from '../scripts/script-gate.mjs';
import {selectChunkScenes} from '../scripts/chunk-review.mjs';
import {runVisualReview} from '../scripts/visual-review.mjs';

const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('fold is rigid at all angles and exact registration occurs only at closure',async(t)=>{
  const dir=mkdtempSync(join(resolve('node_modules'),'.fold-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const outfile=join(dir,'fold.mjs');
  await build({entryPoints:['engine/paper-fold.jsx'],bundle:true,platform:'node',format:'esm',outfile,external:['react']});
  const {foldGeometry}=await import(pathToFileURL(outfile));
  const original=foldGeometry(0).left;
  for (const angle of [0,30,90,153,170,180]) {
    const {left,right}=foldGeometry(angle);
    assert.equal(distance(left[0],right[0]),0);
    assert.equal(distance(left.at(-1),right.at(-1)),0);
    assert.ok(Math.abs(distance(left[0],left[1])-distance(original[0],original[1]))<1e-10);
    assert.equal(distance(left[1],right[1])<1e-10,angle===180);
  }
  const {left,gap}=foldGeometry(180,true);
  assert.equal(gap.length,3);
  for (let i=0;i<3;i++) assert.ok(distance(left[i+2],gap[i])<1e-10);
});

test('first symmetry source checkpoint has all eight owned, verbatim and legible beats',async()=>{
  const dir='lessons/fold-test-symmetry';
  const json=f=>JSON.parse(readFileSync(`${dir}/${f}`));
  const lesson=json('lesson.json');
  const plan=json('blueprint/chunk-01.json').beats;
  const {start,end}=json('blueprint/CHUNKS.json').chunks[0].scriptSpan;
  const scenes=selectChunkScenes(lesson.formats.long,plan);
  assert.equal(scenes.length,8);
  assert.deepEqual(lessonWords(scenes),parseScript(readFileSync(`${dir}/SCRIPT.md`,'utf8').split('\n').slice(start-1,end).join('\n')).words);
  assert.deepEqual((await runVisualReview({...lesson,formats:{long:scenes}})).errors,[]);
});
