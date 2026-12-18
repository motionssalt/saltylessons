import test from 'node:test';
import assert from 'node:assert/strict';
import {checkSync} from '../scripts/sync-check.mjs';

const words = (arr) => arr.map(([w, start, end]) => ({w, start, end}));
const lesson = (cues, extra = {}) => ({fps: 30, scenes: [
  {index: 0, seconds: 5, alignment: {source: 'whisper', words: words([['negative', 0.3, 0.8], ['three', 1.0, 1.4], ['left', 3.0, 3.4]]), cues, unbound: [], ...extra}},
  {index: 1, seconds: 4, alignment: {source: 'whisper', words: words([['adding', 0.5, 0.9]]), cues: [], unbound: []}}]});

test('a lesson with every cue inside its window passes', () => {
  const r = checkSync(lesson([
    {action: 0, word: 'negative', rule: 'noun', tWord: 0.3, start: 0.1},
    {action: 1, word: 'three', rule: 'count', tWord: 1.0, start: 0.9667 + 0.0333},
    {action: 2, word: 'left', rule: 'punch', tWord: 3.0, start: 3.1667}]), {final: true, requireBound: true});
  assert.deepEqual(r.errors, []);
  assert.equal(r.report.filter((x) => x.rule).length, 3);
});

test('noun that appears late, count that is early, punchline that fires before the word all fail', () => {
  const r = checkSync(lesson([
    {action: 0, word: 'negative', rule: 'noun', tWord: 0.3, start: 0.6},
    {action: 1, word: 'three', rule: 'count', tWord: 1.0, start: 0.6},
    {action: 2, word: 'left', rule: 'punch', tWord: 3.0, start: 2.6}]));
  assert.equal(r.errors.length, 3);
});

test('noun far too early (more than 350 ms) fails', () => {
  assert.equal(checkSync(lesson([{action: 0, word: 'negative', rule: 'noun', tWord: 0.3, start: 0.0}], {})).errors.length, 0);
  assert.equal(checkSync(lesson([{action: 0, word: 'three', rule: 'noun', tWord: 1.0, start: 0.4}])).errors.length, 1);
});

test('scene cut needs at least 400 ms of silence across the boundary', () => {
  const l = lesson([]); l.scenes[0].seconds = 3.5; l.scenes[1].alignment.words[0].start = 0.02; // 0.1 tail + 0.02 head
  const r = checkSync(l);
  assert.match(r.errors[0], /cut before scene 1/);
  assert.deepEqual(checkSync(lesson([])).errors, []);
});

test('final renders reject estimated alignment; unbound cues rejected when required', () => {
  const l = lesson([]); l.scenes[0].alignment.source = 'estimate';
  assert.match(checkSync(l, {final: true}).errors[0], /forced alignment/);
  assert.equal(checkSync(l, {final: false}).errors.length, 0);
  const u = lesson([], {unbound: [1]});
  assert.match(checkSync(u, {requireBound: true}).errors[0], /no word-bound cue/);
});
