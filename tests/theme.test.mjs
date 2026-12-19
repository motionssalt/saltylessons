import test from 'node:test';
import assert from 'node:assert/strict';
import {TOKENS, FLOORS, applyTheme, theme} from '../engine/theme.mjs';

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('light theme follows the spec tokens', () => {
  const t = TOKENS.light;
  assert.equal(t.navy, '#F4F5F7'); assert.equal(t.ink, '#151517'); assert.equal(t.gold, '#FF7038'); assert.equal(t.teal, '#427BFF');
  assert.equal(t.dot, '#D5D8DF'); assert.equal(t.surface, '#FFFFFF'); assert.equal(t.muted, '#5C606A'); assert.equal(t.goldText, '#B83E12');
  assert.notEqual(t.navy.toUpperCase(), '#FFFFFF'); assert.notEqual(t.ink.toUpperCase(), '#000000');
});
test('contrast floors on the canvas', () => {
  const t = TOKENS.light;
  assert.ok(contrast(t.ink, t.navy) > 15); assert.ok(contrast(t.teal, t.navy) >= 3.0);
  assert.ok(contrast(t.goldText, t.navy) >= 4.5, 'small terracotta text must reach 4.5:1');
  assert.ok(contrast(t.green, t.navy) >= 4.5);
});
test('light and dark expose the same keys so lessons run on either', () => {
  assert.deepEqual(Object.keys(TOKENS.light).sort(), Object.keys(TOKENS.dark).sort());
});
test('applyTheme switches the shared object; light is the default', () => {
  assert.equal(theme.navy, '#F4F5F7');
  applyTheme('dark'); assert.equal(theme.navy, '#111114'); applyTheme('light'); assert.equal(theme.navy, '#F4F5F7');
  assert.throws(() => applyTheme('neon'));
});
test('phone floors', () => {
  assert.ok(FLOORS.minText >= 26 && FLOORS.minStroke >= 2.5 && FLOORS.safeBottom >= 0.18 && FLOORS.maxGroups === undefined);
});

test('every theme.<key> read by the engine exists in both themes (undefined fills render black)', async () => {
  const {readdirSync, readFileSync} = await import('node:fs');
  const used = new Set();
  for (const f of readdirSync(new URL('../engine/', import.meta.url)).filter((n) => /\.(jsx|mjs)$/.test(n))) {
    for (const m of readFileSync(new URL(`../engine/${f}`, import.meta.url), 'utf8').matchAll(/\btheme\.(?!mjs\b)([A-Za-z0-9_]+)/g)) used.add(m[1]);
  }
  for (const key of used) for (const name of ['light', 'dark']) assert.ok(key in TOKENS[name], `theme.${key} is used by the engine but missing from the ${name} theme`);
});
