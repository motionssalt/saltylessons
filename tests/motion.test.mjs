import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPRING_PRESETS,
  solveSpring,
  entranceTransform,
  exitTransform,
  computeImpact,
  computeCamera,
  easeNaturalStroke,
} from '../engine/motion.mjs';

test('spring presets pop, settle, drop, stretch show overshoot vs steady settle', () => {
  assert.deepEqual(Object.keys(SPRING_PRESETS).sort(), ['drop', 'pop', 'settle', 'stretch']);
  const popSamples = Array.from({ length: 20 }, (_, f) => solveSpring(f, 30, 'pop'));
  const settleSamples = Array.from({ length: 20 }, (_, f) => solveSpring(f, 30, 'settle'));
  assert.ok(Math.max(...popSamples) > 1.02, 'pop should overshoot 1.0');
  assert.ok(Math.max(...settleSamples) <= 1.015, 'settle should stay steady without wild bounce');

  // Drop has squash at landing
  const dropLand = entranceTransform({ preset: 'drop', frame: 5, startFrame: 0, fps: 30 });
  assert.ok(dropLand.scaleX > 1.02 && dropLand.scaleY < 0.98, 'drop squashes horizontally on impact');

  // Pop has 2-frame anticipation before launch
  const popAnt = entranceTransform({ preset: 'pop', frame: 1, startFrame: 0, fps: 30 });
  assert.ok(popAnt.scaleY < 0.95 && popAnt.ty > 0, 'pop anticipates downward before spring launch');

  // Purposeful exit shrinks and fades
  const ext = exitTransform({ exit: 'shrinkPop', frame: 95, exitStartFrame: 90, durationFrames: 10 });
  assert.ok(ext.opacity < 1 && ext.scaleX < 1);
});

test('camera modes pushIn, pan, pullBack and impact burst behave as expected', () => {
  const pushStart = computeCamera({ camera: 'pushIn', frame: 0, fps: 30, durationInFrames: 90, width: 1920, height: 1080, focusX: 600, focusY: 320 });
  const pushMid = computeCamera({ camera: 'pushIn', frame: 55, fps: 30, durationInFrames: 90, width: 1920, height: 1080, focusX: 600, focusY: 320 });
  assert.ok(pushMid.zoom > pushStart.zoom && pushMid.panX > 0 && pushMid.panY > 0);

  const panA = computeCamera({ camera: 'pan', frame: 5, fps: 30, durationInFrames: 90, width: 1920, height: 1080 });
  const panB = computeCamera({ camera: 'pan', frame: 85, fps: 30, durationInFrames: 90, width: 1920, height: 1080 });
  assert.notEqual(Math.round(panA.panX), Math.round(panB.panX));

  const pullStart = computeCamera({ camera: 'pullBack', frame: 0, fps: 30, durationInFrames: 90, width: 1920, height: 1080 });
  const pullEnd = computeCamera({ camera: 'pullBack', frame: 80, fps: 30, durationInFrames: 90, width: 1920, height: 1080 });
  assert.ok(pullStart.zoom > pullEnd.zoom && Math.abs(pullEnd.zoom - 1) < 0.02);

  const imp = computeImpact(33, 30, 30, 'reveal');
  assert.ok(imp.active && imp.particles.length === 10 && imp.flash > 0);
  const noImp = computeImpact(80, 30, 30, 'reveal');
  assert.equal(noImp.active, false);

  assert.equal(easeNaturalStroke(0), 0);
  assert.equal(easeNaturalStroke(1), 1);
});

// ---- Round 6 camera language ----
const camArgs = (camera, frame, extra = {}) => computeCamera({ camera, frame, fps: 30, durationInFrames: 150, width: 1920, height: 1080, focusX: 700, focusY: 400, ...extra });

test('whipPan arrives from the side with motion blur and roll, then settles exactly', () => {
  const s = camArgs({ mode: 'whipPan', dir: 'right' }, 0), m = camArgs({ mode: 'whipPan', dir: 'right' }, 8), e = camArgs({ mode: 'whipPan', dir: 'right' }, 60);
  assert.ok(s.panX > 900, 'starts far off to the side');
  assert.ok(m.blur > 6, 'motion blur peaks mid-whip');
  assert.ok(Math.abs(e.panX) < 1 && e.blur < 0.5 && Math.abs(e.roll) < 0.01 && Math.abs(e.zoom - 1) < 0.001, 'settles to rest');
  const l = camArgs({ mode: 'whipPan', dir: 'left' }, 0);
  assert.ok(l.panX < -900 && l.roll < 0, 'left whip mirrors');
});

test('dollyZoom grows the subject while the background recedes', () => {
  const a = camArgs({ mode: 'dollyZoom', amount: 0.3 }, 0), b = camArgs({ mode: 'dollyZoom', amount: 0.3 }, 120);
  assert.ok(b.zoom > a.zoom + 0.25 && b.bgZoom < a.bgZoom - 0.2, 'opposing foreground/background scale');
});

test('rackFocus sharpens the stage while the background softens', () => {
  const a = camArgs({ mode: 'rackFocus' }, 0), b = camArgs({ mode: 'rackFocus' }, 60);
  assert.ok(a.blur > 8 && b.blur < 0.1 && b.bgBlur > 4);
});

test('handheld is smooth, bounded micro-drift with slight roll', () => {
  const samples = Array.from({ length: 150 }, (_, f) => camArgs('handheld', f));
  assert.ok(samples.every((c) => Math.abs(c.panX) < 12 && Math.abs(c.panY) < 9 && Math.abs(c.roll) < 0.5));
  assert.ok(Math.max(...samples.map((c) => c.roll)) > 0.05, 'actually moves');
  const stepMax = Math.max(...samples.slice(1).map((c, i) => Math.abs(c.panX - samples[i].panX)));
  assert.ok(stepMax < 1.2, 'no jitter between frames');
});

test('punchIn overshoots on the key word, holds, and returns to rest', () => {
  const cfg = { mode: 'punchIn', at: 1, zoom: 1.4 };
  const peak = Math.max(...Array.from({ length: 60 }, (_, f) => camArgs(cfg, 30 + f).zoom));
  assert.ok(peak > 1.4, 'overshoots target zoom');
  assert.equal(camArgs(cfg, 0).zoom, 1);
  assert.ok(Math.abs(camArgs(cfg, 140).zoom - 1) < 0.001, 'back to rest');
});

test('rackFocus defocusIn softens from sharp first, then pulls focus', () => {
  const cfg = { mode: 'rackFocus', fromBlur: 8, dur: 1.0, defocusIn: 0.2 };
  assert.equal(camArgs(cfg, 0).blur, 0, 'starts sharp so a continuation does not pop');
  assert.ok(camArgs(cfg, 7).blur > 6, 'soft after the defocus ramp');
  assert.ok(camArgs(cfg, 60).blur < 0.1, 'sharp again after the pull');
});
