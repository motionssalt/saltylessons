import test from 'node:test';
import assert from 'node:assert/strict';
import {stateAt, sinceLastKey, EASES} from '../engine/keys.mjs';

test('numbers tween between keys, discrete values switch, init holds before the first key', () => {
  const keys = [{t: 1, set: {cuts: 2, label: 'halves'}, dur: 0.5}, {t: 3, set: {cuts: 4}, dur: 1}];
  assert.equal(stateAt({cuts: 1}, keys, 0.5).cuts, 1);
  assert.equal(stateAt({cuts: 1}, keys, 0.99).cuts, 1);
  const mid = stateAt({cuts: 1}, keys, 1.25).cuts;
  assert.ok(mid > 1 && mid < 2, `mid ${mid}`);
  assert.equal(stateAt({cuts: 1}, keys, 1.6).cuts, 2);
  assert.equal(stateAt({cuts: 1, label: ''}, keys, 1.01).label, 'halves');
  assert.equal(stateAt({cuts: 1}, keys, 5).cuts, 4);
});

test('a later key tweens from the value the earlier key reached, not from init', () => {
  const keys = [{t: 1, set: {x: 10}, dur: 0.2}, {t: 2, set: {x: 20}, dur: 1, ease: 'linear'}];
  assert.equal(stateAt({x: 0}, keys, 2.5).x, 15);
});

test('spring ease overshoots by about 8-12 percent, editorial ease never exceeds 1', () => {
  let peak = 0, ed = 0;
  for (let u = 0; u <= 1; u += 0.005) { peak = Math.max(peak, EASES.spring(u)); ed = Math.max(ed, EASES.editorial(u)); }
  assert.ok(peak > 1.04 && peak < 1.16, `spring peak ${peak}`);
  assert.ok(ed <= 1.0001);
});

test('sinceLastKey', () => {
  assert.equal(sinceLastKey([{t: 2}, {t: 4}], 1), Infinity);
  assert.equal(sinceLastKey([{t: 2}, {t: 4}], 4.5), 0.5);
});

test('board.jsx animates both keyTimes and resolved keys[].t (regression for frozen keyframes)', async () => {
  const { readFileSync } = await import('node:fs');
  const boardSrc = readFileSync('engine/board.jsx', 'utf8');
  const voiceSrc = readFileSync('scripts/voice.py', 'utf8');
  const mixerSrc = readFileSync('scripts/mixer.py', 'utf8');
  assert.match(voiceSrc, /act\["keyTimes"\]\s*=\s*resolved_keys/, 'voice.py must emit keyTimes');
  assert.match(boardSrc, /a\.keyTimes\s*\?\?/, 'board.jsx must fall back to resolved keys');
  assert.match(mixerSrc, /a\.get\("keyTimes"\)\s*or/, 'mixer.py must read keyTimes with keys fallback');
  const verifySrc = readFileSync('scripts/verify-video.sh', 'utf8');
  assert.ok(!verifySrc.includes('== draft || $quality == final ]]; then ew='), 'verify-video.sh must not halve final resolution');
});
