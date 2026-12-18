import test from 'node:test';
import assert from 'node:assert/strict';
import {parseScript, wordsOf, expectedSeconds, preRenderCheck, durationCheck, verbatimCheck} from '../scripts/script-gate.mjs';

// synthetic 12-minute lesson: 10 concepts, each = 1 intro scene + 2 worked steps => 20 steps, ~1550 words
function synth() {
  let md = '# Synthetic lesson\n'; const scenes = []; let n = 0;
  const sentence = (len) => Array.from({length: len}, () => `w${n++}`).join(' ') + '.';
  for (let c = 0; c < 10; c++) {
    md += `## Concept: C${c}\n`;
    const intro = [sentence(37), sentence(36)].join(' ');
    md += intro + '\n';
    scenes.push({heading: `c${c}`, concept: `C${c}`, beats: [{text: intro}]});
    for (let s = 0; s < 2; s++) {
      md += `### Step: s${c}${s}\n`;
      const t = [sentence(21), sentence(21)].join(' ');
      md += t + '\n';
      scenes.push({heading: `c${c}s${s}`, concept: `C${c}`, step: true, beats: [{text: t}]});
    }
  }
  return {md, scenes};
}
// fake TTS at a given words-per-minute with 0.28 s beat pause and a scene tail, then optional global speed factor
function timeline(scenes, wpm = 135, factor = 1) {
  return scenes.map((s) => {
    const sub = []; let t = 0.18;
    for (const b of s.beats) { const len = wordsOf(b.text).length / wpm * 60 / factor; sub.push({start: t, end: t + len}); t += len + 0.28; }
    return {seconds: Math.ceil((t + 0.4) * 30) / 30, subtitles: sub};
  });
}

test('synthetic 12-minute script is about 1,550 words and lands near 13 minutes', () => {
  const {md, scenes} = synth();
  const pre = preRenderCheck({scriptMd: md, scenes});
  assert.deepEqual(pre.errors, []);
  assert.ok(pre.script.words.length > 1450 && pre.script.words.length < 1650, String(pre.script.words.length));
  assert.equal(pre.script.steps, 20); assert.equal(pre.script.concepts.length, 10);
  const T = expectedSeconds({words: pre.script.words.length, steps: 20, concepts: 10});
  assert.ok(T > 700 && T < 800, String(T));
  const r = durationCheck({script: pre.script, scenes, timeline: timeline(scenes)});
  assert.ok(r.info.actual > 600 && r.info.actual < 900, JSON.stringify(r.info));
  // concepts get >=30s and steps >=10s only if the scenes are long enough: 80-word concept at 135 wpm is ~35 s with its steps
  assert.deepEqual(r.errors.filter((e) => /Over-compressed|Padded|speed/.test(e)), [], r.errors.join('; '));
});

test('forced to 2 minutes (the old failure) fails the gate', () => {
  const {md, scenes} = synth();
  const script = parseScript(md);
  const squeezed = scenes.map(() => ({seconds: 12, subtitles: [{start: 0.2, end: 11}]}));
  const r = durationCheck({script, scenes, timeline: squeezed});
  assert.ok(r.errors.some((e) => /Over-compressed/.test(e)), r.errors.join('; '));
  assert.ok(r.errors.some((e) => /wpm/.test(e)));
});

test('audio sped up 1.5x fails on tempo/wpm/length', () => {
  const {md, scenes} = synth();
  const r = durationCheck({script: parseScript(md), scenes, timeline: timeline(scenes, 135, 1.5), tempo: 1.5});
  assert.ok(r.errors.some((e) => /tempo/.test(e)));
  assert.ok(r.errors.some((e) => /wpm|Over-compressed/.test(e)));
});

test('too short concept and too short worked step are reported', () => {
  const script = parseScript('## Concept: A\n### Step: x\nOne two three four five six seven eight.');
  const scenes = [{heading: 'a', concept: 'A', step: true, beats: [{text: 'One two three four five six seven eight.'}]}];
  const tl = [{seconds: 5, subtitles: [{start: 0, end: 3.5}]}];
  const r = durationCheck({script, scenes, timeline: tl});
  assert.ok(r.errors.some((e) => /Concept "A"/.test(e)));
  assert.ok(r.errors.some((e) => /Worked step/.test(e)));
});

test('dropping, summarising or reordering a word is caught word for word', () => {
  const {md, scenes} = synth();
  const sw = parseScript(md).words;
  const dropped = structuredClone(scenes); dropped[3].beats[0].text = dropped[3].beats[0].text.replace('w160 ', '');
  assert.match(verbatimCheck(sw, dropped)[0], /Script altered/);
  const truncated = scenes.slice(0, -1);
  assert.match(verbatimCheck(sw, truncated)[0], /first difference/);
  const swapped = structuredClone(scenes); swapped[0].beats[0].text = swapped[0].beats[0].text.replace('w0 w1', 'w1 w0');
  assert.equal(verbatimCheck(sw, swapped).length, 1);
  assert.deepEqual(verbatimCheck(sw, scenes), []);
});

test('markdown notes and punctuation do not count as spoken words', () => {
  const p = parseScript('# T\n> note\n<!-- hidden -->\n## Concept: A\nDon\u2019t stop, it\'s fine!');
  assert.deepEqual(p.words, ["don't", 'stop', "it's", 'fine']);
});

test('teaser must be 60 to 120 seconds', () => {
  const script = parseScript('word '.repeat(60));
  const scenes = [{heading: 't', beats: [{text: 'word '.repeat(60)}]}];
  const ok = durationCheck({format: 'teaser', script, scenes, timeline: [{seconds: 40, subtitles: [{start: 0, end: 27}]}]});
  assert.ok(ok.errors.some((e) => /Teaser/.test(e)));
  const fine = durationCheck({format: 'teaser', script, scenes, timeline: [{seconds: 70, subtitles: [{start: 0, end: 27}]}]});
  assert.ok(!fine.errors.some((e) => /Teaser/.test(e)));
});
