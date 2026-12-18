import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { auditSvgMarkup } from '../scripts/legibility-check.mjs';
import { checkImmersion } from '../scripts/immersion-check.mjs';

const dir = mkdtempSync(join(resolve('node_modules'), '.r3-'));
const visOut = join(dir, 'visuals.mjs');
const s3dOut = join(dir, 'scene3d.mjs');
await build({ entryPoints: [resolve('engine/visuals.jsx')], bundle: true, format: 'esm', outfile: visOut, platform: 'node', jsx: 'transform', loader: { '.jsx': 'jsx' }, external: ['react', 'react-dom'] });
await build({ entryPoints: [resolve('engine/scene3d.jsx')], bundle: true, format: 'esm', outfile: s3dOut, platform: 'node', jsx: 'transform', loader: { '.jsx': 'jsx' }, external: ['react', 'react-dom', 'three'] });

const { GENERATORS, GEN_NAMES } = await import(pathToFileURL(visOut).href);
const { Scene3D } = await import(pathToFileURL(s3dOut).href);
const React = (await import('react')).default;
const { renderToStaticMarkup } = await import('react-dom/server');

test('G4: legibility audit bans KEEP THIS, sub-26px text, sub-36px labels, and sub-3px strokes', () => {
  assert.ok(auditSvgMarkup('<svg width="1920" height="1080" viewBox="0 0 1920 1080"><text font-size="20">small</text></svg>').length > 0);
  assert.ok(auditSvgMarkup('<svg width="1920" height="1080" viewBox="0 0 1920 1080"><text data-role="label" font-size="30">label</text></svg>').length > 0);
  assert.ok(auditSvgMarkup('<svg width="1920" height="1080" viewBox="0 0 1920 1080"><path d="M0 0 L100 100" stroke="#1a1a1a" stroke-width="1.5"/></svg>').length > 0);
  assert.ok(auditSvgMarkup('<svg width="1920" height="1080" viewBox="0 0 1920 1080"><text font-size="40">KEEP THIS</text></svg>').some((e) => /KEEP THIS/.test(e)));
  assert.deepEqual(
    auditSvgMarkup('<svg width="1920" height="1080" viewBox="0 0 1920 1080"><text data-role="label" font-size="42">Clear</text><path d="M0 0 L100 100" stroke="#1a1a1a" stroke-width="4"/></svg>'),
    [],
  );
});

test('G4: 400px blur check distinguishes crisp phone typography from blurred/washed frames', () => {
  const td = mkdtempSync(join(tmpdir(), 'blur-'));
  try {
    const crisp = join(td, 'crisp.png');
    const blurry = join(td, 'blurry.png');
    // High-contrast crisp bars mimicking bold 1080p shapes/lines downscaled cleanly to 400px
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=#FAF7F2:s=1920x1080', '-vf', 'drawbox=x=300:y=260:w=1320:h=36:color=#1A1A1A:t=fill,drawbox=x=300:y=420:w=900:h=48:color=#2E50E9:t=fill', '-frames:v', '1', crisp]);
    // Heavily blurred, washed-out low-contrast frame mimicking smeared tiny strokes
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=#FAF7F2:s=1920x1080', '-vf', 'drawbox=x=300:y=260:w=1320:h=6:color=#1A1A1A:t=fill,boxblur=18:2', '-frames:v', '1', blurry]);
    const out1 = JSON.parse(execFileSync('python3', ['scripts/blur-check.py', '--image', crisp], { encoding: 'utf8' }));
    assert.equal(out1.ok, true, `Expected crisp frame to pass, got: ${JSON.stringify(out1)}`);
    assert.throws(() => execFileSync('python3', ['scripts/blur-check.py', '--image', blurry], { stdio: 'pipe' }));
  } finally {
    rmSync(td, { recursive: true, force: true });
  }
});

test('G5b: Graph2 zoom-through-scales re-samples curve sharply across scales and renders readable badge', () => {
  const g1 = renderToStaticMarkup(React.createElement('svg', { width: 1200, height: 690 }, React.createElement(GENERATORS.graph2, { a: { fn: 'x^2', xr: [-4, 4], yr: [-1, 10], focus: [1, 1] }, s: { draw: 1, x: 1, tangent: 1, zoom: 1 }, w: 1200, h: 690, t: 1 })));
  const g50 = renderToStaticMarkup(React.createElement('svg', { width: 1200, height: 690 }, React.createElement(GENERATORS.graph2, { a: { fn: 'x^2', xr: [-4, 4], yr: [-1, 10], focus: [1, 1] }, s: { draw: 1, x: 1, tangent: 1, zoom: 50 }, w: 1200, h: 690, t: 2 })));
  assert.ok(g50.includes('50x'), 'Zoom badge 50x rendered');
  assert.notEqual(g1, g50, 'Curve re-renders dynamically when zooming from 1x to 50x');
});

test('G5b: Scene3D renders solids, parametric surfaces, and cross-section slices cleanly with 36px+ labels', () => {
  const coneCut = renderToStaticMarkup(React.createElement('svg', { width: 900, height: 650 }, React.createElement(Scene3D, { a: { shape: 'cone', sliceTiltDeg: 28, label: 'Cross-section: ellipse' }, s: { orbitDeg: 35, elevDeg: 24, cut: 0.45 }, w: 900, h: 650 })));
  assert.ok(coneCut.includes('data-scene3d="cone"'));
  assert.ok(coneCut.includes('Cross-section: ellipse'));
  const errs = auditSvgMarkup(`<svg width="1920" height="1080" viewBox="0 0 1920 1080">${coneCut}</svg>`, 'coneCut');
  assert.deepEqual(errs, []);
});

test('G6: new generators balance, clock, vehicle, person register and meet phone floors', () => {
  for (const name of ['balance', 'clock', 'vehicle', 'person']) {
    assert.ok(GEN_NAMES.includes(name), `missing ${name}`);
    const svg = renderToStaticMarkup(React.createElement('svg', { width: 1200, height: 680, viewBox: '0 0 1200 680' }, React.createElement(GENERATORS[name], { a: { label: 'Check' }, s: { tilt: 0, minutes: 90, x: 0.5, pose: 'aha' }, w: 1200, h: 680, t: 1 })));
    assert.deepEqual(auditSvgMarkup(`<svg width="1920" height="1080" viewBox="0 0 1920 1080">${svg}</svg>`, name), []);
  }
});

test('G5b: immersionCheck catches un-enacted zoom or 3D claims and missing enacts fields', () => {
  const bad = {
    syncVersion: 3,
    formats: {
      long: [{
        heading: 'Bad',
        seconds: 6,
        beats: [{ text: 'Zoom in close until the curve looks like a straight line.', actions: [0] }],
        actions: [{ kind: 'math', tex: 'y=x^2', cue: { word: 'Zoom' }, enacts: 'Shows equation' }],
      }],
    },
  };
  assert.ok(checkImmersion(bad, { requireEnacts: true }).some((e) => /zoom/i.test(e)));
  const good = {
    syncVersion: 3,
    formats: {
      long: [{
        heading: 'Zoom',
        seconds: 6,
        beats: [{ text: 'Zoom in close until the curve flattens into a straight line.', actions: [0] }],
        actions: [{
          kind: 'visual',
          gen: 'graph2',
          props: { fn: 'x^2', focus: [1, 1] },
          init: { zoom: 1, tangent: 1, x: 1 },
          keys: [{ cue: { word: 'Zoom' }, set: { zoom: 60 }, dur: 2 }],
          cue: { word: 'Zoom' },
          enacts: 'Zooms parabola window 60x at x=1 so curve flattens into its tangent line',
        }],
      }],
    },
  };
  assert.deepEqual(checkImmersion(good, { requireEnacts: true }), []);
});

test.after(() => rmSync(dir, { recursive: true, force: true }));
