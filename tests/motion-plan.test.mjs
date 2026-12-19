import test from 'node:test';
import assert from 'node:assert/strict';
import {planMotion} from '../scripts/motion-plan.mjs';
import {gaps, CADENCE} from '../engine/presets.mjs';

const scene = (seconds, actions, words = []) => ({heading: 'h', seconds, actions, alignment: {words}});

test('long narration gets focus pulses so no gap exceeds 3.5 s', () => {
  const s = scene(20, [{kind: 'equation', start: 0.5}, {kind: 'write', start: 2}], [{w: 'x', start: 0.3, end: 19.5}]);
  const r = planMotion([s]);
  assert.deepEqual(r.errors, []);
  assert.ok(s.pulses.length >= 4);
  for (const g of gaps([0.5, 2, ...s.pulses], 19.8)) assert.ok(g.len <= CADENCE.target + 0.15, String(g.len));
});

test('Round 7 (D2): impacts are no longer silently stripped of shake', () => {
  const a = [scene(10, [{kind: 'write', impact: 'reveal', start: 1}]), scene(10, [{kind: 'write', impact: 'mistake', start: 1}]), scene(30, [{kind: 'write', impact: 'reveal', start: 1}])];
  const r = planMotion(a);
  assert.equal(r.report.impactsKept, 3);
  assert.equal(r.report.impactsDropped, 0);
  assert.ok(!a[0].actions[0].noShake && !a[1].actions[0].noShake && !a[2].actions[0].noShake);
});

test('Round 7 (D2): more than 6 groups on screen is advisory warning only; ornaments do not count', () => {
  const many = Array.from({length: 7}, (_, i) => ({kind: 'write', start: i}));
  const res = planMotion([scene(10, many)]);
  assert.deepEqual(res.errors, []);
  assert.match(res.warnings[0], /7 groups/);
  const withOrn = [...many.slice(0, 6), {kind: 'underline', start: 7}];
  const resOrn = planMotion([scene(10, withOrn)]);
  assert.deepEqual(resOrn.errors, []);
  assert.equal(resOrn.warnings.filter((w) => /groups/.test(w)).length, 0);
});
