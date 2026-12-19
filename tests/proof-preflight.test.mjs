import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkBlueprintCoverage} from '../scripts/blueprint-gate.mjs';
import {selectChunkScenes} from '../scripts/chunk-review.mjs';
import {lessonWords,parseScript} from '../scripts/script-gate.mjs';
import {runVisualReview} from '../scripts/visual-review.mjs';

for(const slug of ['fold-test-symmetry','the-garden-path-parser']) {
  test(`${slug} first chunk meets source preflight without needing later scene source`,async()=>{
    const dir=`lessons/${slug}`;
    const json=name=>JSON.parse(readFileSync(`${dir}/${name}`));
    const lesson=json('lesson.json'), {beats}=json('blueprint/chunk-01.json');
    const {start,end}=json('blueprint/CHUNKS.json').chunks[0].scriptSpan;
    const scenes=selectChunkScenes(lesson.formats.long,beats), scoped={...lesson,formats:{long:scenes}};
    assert.deepEqual(lessonWords(scenes),parseScript(readFileSync(`${dir}/SCRIPT.md`,'utf8').split('\n').slice(start-1,end).join('\n')).words);
    assert.deepEqual(checkBlueprintCoverage({version:2,beats},scoped).errors,[]);
    for(const [i,b] of beats.entries()) {
      assert.equal(scenes[i].transitionIn,b.transitions.in.type);
      assert.equal(scenes[i].transitionOut,b.transitions.out.type);
    }
    assert.deepEqual((await runVisualReview(scoped)).errors,[]);
    const first=structuredClone(scoped);
    const a=first.formats.long[0].actions[0];
    delete a.sfx;
    for(const key of a.keys)delete key.sfx;
    assert.match(checkBlueprintCoverage({version:2,beats},first).errors.join('\n'),/beat B001 plans SFX cue/);
  });
}
