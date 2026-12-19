import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyTheme, ACCENT_PRESETS, theme } from '../engine/theme.mjs';

test('D4: ACCENT_PRESETS switch cleanly while keeping light/dark base polarity', () => {
  const names = Object.keys(ACCENT_PRESETS);
  assert.ok(names.length >= 6);
  for (const name of names) {
    applyTheme('light', name);
    assert.equal(theme.navy, '#F4F5F7');
    assert.equal(theme.gold, ACCENT_PRESETS[name].gold);
    applyTheme('dark', name);
    assert.equal(theme.navy, '#111114');
  }
  applyTheme('light');
});

test('D3: backgrounds.jsx exports >= 12 dynamic backgrounds and >= 8 focus moment variants', () => {
  const src = readFileSync('engine/backgrounds.jsx', 'utf8');
  for (const bg of ['paleDrift', 'reactiveDots', 'reactiveGrid', 'parallaxPlanes', 'lightLeaks', 'grainField', 'geometricField', 'depthFog', 'colorFlood', 'scanStrip', 'darkStage', 'splitContrast', 'env3d']) {
    assert.ok(src.includes(`'${bg}'`), `missing background type ${bg}`);
  }
  for (const fm of ['darkGlow', 'spotlightCone', 'vignetteClose', 'blurDesat', 'colorWash', 'lightSweep', 'pulseRing', 'depthPush', 'dimHold']) {
    assert.ok(src.includes(`'${fm}'`), `missing focus moment ${fm}`);
  }
});

test('D5: dnyx-recipes.jsx implements all 42 DNYX style recipes', () => {
  const src = readFileSync('engine/dnyx-recipes.jsx', 'utf8');
  const matches = [...src.matchAll(/case '([a-zA-Z0-9]+)':/g)].map((m) => m[1]);
  assert.equal(matches.length, 42, `expected 42 recipe cases, got ${matches.length}`);
  assert.ok(matches.includes('iconToPill'));
  assert.ok(matches.includes('luminousTag'));
  assert.ok(matches.includes('fringedHook'));
  assert.ok(matches.includes('focusBrackets'));
  assert.ok(matches.includes('cardFan'));
  assert.ok(matches.includes('nodeWiring'));
});
