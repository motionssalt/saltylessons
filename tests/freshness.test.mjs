import test from 'node:test';
import assert from 'node:assert/strict';
import {freshnessCheck, heroSignature} from '../scripts/freshness-check.mjs';

const car = (extra = {}) => ({kind: 'story', prop: 'car', facing: 'right', ...extra});
const lesson = (scenes) => ({formats: {long: scenes}});
const scene = (o = {}) => ({heading: 'A', concept: 'c1', seconds: 10, actions: [car()], metaphor: {id: 'rewinding-car', why_this_visual: 'A car going backwards shows a minus times a minus.'}, ...o});

test('signature ignores timing, position, cue and colour noise', () => {
  const a = heroSignature({actions: [car({cue: {word: 'x'}, pos: {x: 0}, color: 'gold'})]});
  const b = heroSignature({actions: [car({cue: {word: 'y'}, pos: {x: .5}, color: 'teal'})]});
  assert.equal(a, b);
  assert.notEqual(a, heroSignature({actions: [car({rewind: true})]}));
});
test('a fresh lesson passes', () => {
  const prev = [{slug: 'old', lesson: lesson([scene({metaphor: {id: 'taxi-odometer', why_this_visual: 'An odometer makes the change in distance visible.'}, actions: [{kind: 'graph'}]})])}];
  assert.deepEqual(freshnessCheck({lesson: lesson([scene()]), previous: prev}), []);
});
test('same hero visual from the previous five lessons fails without reuse_reason', () => {
  const prev = [{slug: 'old', lesson: lesson([scene({metaphor: {id: 'other', why_this_visual: 'Something else entirely for the old lesson.'}})])}];
  const errs = freshnessCheck({lesson: lesson([scene()]), previous: prev});
  assert.equal(errs.length, 1); assert.match(errs[0], /Stale visual/);
});
test('same metaphor id fails even when the props differ', () => {
  const prev = [{slug: 'old', lesson: lesson([scene({actions: [{kind: 'graph'}]})])}];
  assert.match(freshnessCheck({lesson: lesson([scene()]), previous: prev})[0], /metaphor "rewinding-car"/);
});
test('a valid reuse_reason lets a carried-over visual through', () => {
  const prev = [{slug: 'old', lesson: lesson([scene()])}];
  const l = lesson([scene({metaphor: {id: 'rewinding-car', why_this_visual: 'Continues the car story from the earlier lesson.', reuse_reason: 'Part 2 builds on the same car, now with fractions of a minute.'}})]);
  assert.deepEqual(freshnessCheck({lesson: l, previous: prev}), []);
});
test('only the previous five lessons count', () => {
  const old = {slug: 'l0', lesson: lesson([scene()])};
  const filler = [1, 2, 3, 4, 5].map((i) => ({slug: `f${i}`, lesson: lesson([scene({metaphor: {id: `m${i}`, why_this_visual: 'Filler visual for the sliding window test.'}, actions: [{kind: 'graph', n: i}]})])}));
  assert.deepEqual(freshnessCheck({lesson: lesson([scene()]), previous: [old, ...filler]}), []);
});
test('every concept needs a metaphor', () => {
  const errs = freshnessCheck({lesson: lesson([scene({metaphor: undefined})]), previous: []});
  assert.match(errs[0], /no unique_visual_metaphor/);
});
test('plain math scenes never count as reused', () => {
  const m = (t) => ({heading: 'B', seconds: 5, actions: [{kind: 'equation', tex: t}]});
  assert.deepEqual(freshnessCheck({lesson: lesson([m('a')]), previous: [{slug: 'o', lesson: lesson([m('a')])}]}), []);
});
