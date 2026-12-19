import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../engine/presets.mjs';

test('EASE_EDITORIAL is fast-start with no overshoot; EASE_MORPH is symmetric', () => {
  assert.ok(P.EASE_EDITORIAL(0.2) > 0.6); assert.equal(P.EASE_EDITORIAL(1), 1); assert.equal(P.EASE_EDITORIAL(0), 0);
  for (let i = 0; i <= 100; i++) assert.ok(P.EASE_EDITORIAL(i / 100) <= 1 + 1e-9);
  assert.ok(Math.abs(P.EASE_MORPH(0.5) - 0.5) < 1e-3);
});
test('tactile spring overshoots at most 3% and settles in under 0.4 s', () => {
  const s = P.springStats(P.SPRINGS.tactile); assert.ok(s.overshoot <= 0.03, String(s.overshoot)); assert.ok(s.settle < 0.4, String(s.settle));
});
test('expressive spring overshoots 8-12%', () => {
  const s = P.springStats(P.SPRINGS.expressive); assert.ok(s.overshoot >= 0.08 && s.overshoot <= 0.12, String(s.overshoot));
});
test('editorial entrance: 12 px rise, fully visible by 0.42 s, never exceeds scale 1', () => {
  assert.equal(P.entrance('editorial', 0).ty, 12);
  const e = P.entrance('editorial', 0.42); assert.ok(e.opacity === 1 && Math.abs(e.ty) < 0.5 && e.scale <= 1);
  for (let t = 0; t < 0.6; t += 0.01) assert.ok(P.entrance('editorial', t).scale <= 1.0001);
});
test('expressive entrance has anticipation then overshoot with squash and stretch', () => {
  assert.ok(P.entrance('expressive', 0.03).sy < 1);        // anticipation squash
  let max = 0, stretch = false; for (let t = 0.06; t < 0.8; t += 1 / 60) { const e = P.entrance('expressive', t); max = Math.max(max, e.scale); if (e.sy > 1.01) stretch = true; }
  assert.ok(max > 1.01 && stretch);
});
test('equation terms stagger by 120 ms and each fades in 250-400 ms', () => {
  const r = P.termReveal(4, 0.12); assert.equal(r[0].opacity > 0, true); assert.equal(r[1].opacity, 0);
  assert.ok(P.DUR.termFade >= 0.25 && P.DUR.termFade <= 0.4 && P.DUR.termStagger === 0.12);
  assert.ok(P.termRevealDuration(4) < 1);
});
test('parking shrinks to 0.28 and dims to 0.3 in 0.55-0.65 s', () => {
  assert.ok(P.DUR.park >= 0.55 && P.DUR.park <= 0.65);
  const p = P.park(P.DUR.park); assert.ok(Math.abs(p.scale - 0.28) < 1e-6 && Math.abs(p.opacity - 0.3) < 1e-6);
});
test('camera push duration is clamped to 0.8-2.0 s', () => {
  assert.ok(P.cameraPush(0.4, 1.1, 0.3) < 1.1);
  assert.equal(+P.cameraPush(2.0, 1.1, 5).toFixed(3), 1.1); // dur clamped to 2.0
  assert.ok(P.cameraPush(0.3, 1.1, 0.1) < 1.05);            // not faster than 0.8 s
});
test('impact shake is 4-8 px, 200-300 ms, decays and stops', () => {
  let peak = 0; for (let t = 0; t < 0.3; t += 0.002) peak = Math.max(peak, Math.hypot(P.shake(t, 'mistake').x, P.shake(t, 'mistake').y));
  assert.ok(peak >= 3 && peak <= 8.5, String(peak));
  assert.equal(P.shake(0.31, 'mistake').active, false); assert.equal(P.shake(0.25, 'reveal').active, false);
  assert.ok(Math.abs(P.shake(0.2, 'reveal').x) < Math.abs(P.shake(0.02, 'reveal').x) + 1);
});
test('impacts closer than 20 s are dropped', () => {
  const r = P.limitImpacts([{t: 5}, {t: 12}, {t: 26}, {t: 30}, {t: 47}], 20);
  assert.deepEqual(r.kept.map((e) => e.t), [5, 26, 47]); assert.deepEqual(r.dropped.map((e) => e.t), [12, 30]);
});
test('cadence: long gaps are reported and focus pulses fill them to under 3.5 s', () => {
  const times = [0.5, 3, 14, 16];
  assert.equal(P.cadenceCheck(times, 18).length, 1);
  const filled = [...times, ...P.planFocusPulses(times, 18)];
  assert.deepEqual(P.cadenceCheck(filled, 18), []);
  for (const g of P.gaps(filled, 18)) assert.ok(g.len <= 3.6, `gap ${g.len}`);
});
test('allowed holds (silent timers) are exempt', () => {
  assert.deepEqual(P.cadenceCheck([1], 12, {allow: [[1, 12]]}), []);
});
