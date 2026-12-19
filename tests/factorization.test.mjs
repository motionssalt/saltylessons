import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {durationCheck, preRenderCheck, wordsOf} from '../scripts/script-gate.mjs';

const root = new URL('../lessons/factorization-from-scratch/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const lesson = JSON.parse(read('lesson.json'));

for (const format of ['long', 'teaser']) {
  const suffix = format === 'teaser' ? '.teaser' : '';
  test(`factorization ${format}: blueprint, narration and word cues agree`, () => {
    const scenes = lesson.formats[format];
    const plan = JSON.parse(read(`blueprint${suffix}.json`));
    const {script, errors} = preRenderCheck({format, scriptMd: read(`SCRIPT${suffix}.md`), scenes});
    assert.deepEqual(errors, []);
    assert.equal(scenes.length, plan.beats.length);
    for (const [i, scene] of scenes.entries()) {
      const beat = plan.beats[i];
      assert.deepEqual(scene.beatIds, [beat.id]);
      assert.equal(scene.beats[0].text, beat.narration);
      const words = wordsOf(beat.narration);
      for (const action of scene.actions) {
        assert.equal(action.beatId, beat.id);
        assert.equal(action.start, undefined);
        for (const {cue} of [action, ...(action.keys ?? [])]) {
          assert.ok(words.filter((word) => word === cue.word).length >= (cue.nth ?? 1), `${beat.id}: missing cue ${cue.word}`);
        }
      }
    }
    // Structural timing sanity only; measured narration is checked after actual TTS.
    const timeline = scenes.map((s) => ({seconds: s.seconds, subtitles: [{start: 0, end: wordsOf(s.beats[0].text).length * 60 / 133}]}));
    assert.deepEqual(durationCheck({format, script, scenes, timeline}).errors, []);
  });
}

test('factorization companion includes all 20 chapters, all 30 exam prompts and the answer key', () => {
  const wb = read('WORKBOOK.md');
  const chapters = [...wb.matchAll(/^LESSON (\d+): [A-Z][A-Z ]+/gm)].map((m) => Number(m[1]));
  const expected = Array.from({length: 20}, (_, i) => i + 1);
  assert.deepEqual(chapters.slice(-20), expected);
  const [exam, answers] = wb.split('LESSON 20: FINAL EXAMINATION').at(-1).split('ANSWER KEY');
  const numbers = (s) => [...s.matchAll(/^(\d+)\. /gm)].slice(0, 30).map((m) => Number(m[1]));
  assert.deepEqual(numbers(exam), Array.from({length: 30}, (_, i) => i + 1));
  assert.deepEqual(numbers(answers), numbers(exam));
  assert.equal(read('script.md'), read('SCRIPT.md'));
});
