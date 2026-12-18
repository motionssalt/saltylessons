import test from 'node:test';
import assert from 'node:assert/strict';
import {mathSvg} from '../scripts/math.mjs';
test('no glyph carries its own transform (it is folded into the matrix once)', () => {
  const {glyphs} = mathSvg(String.raw`f'(x)=\text{slope at } x`);
  assert.ok(glyphs.length > 10);
  for (const g of glyphs) assert.doesNotMatch(g.html.slice(0, g.html.indexOf('>') + 1), /transform=/);
});
test('glyph x positions follow reading order for \\text', () => {
  const {glyphs} = mathSvg(String.raw`a=\text{slope at } x`);
  const xs = glyphs.map((g) => g.matrix[4]);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] >= xs[i - 1]);
});
