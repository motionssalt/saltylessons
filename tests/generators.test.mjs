// G6: the scene generators render to valid SVG for representative states (esbuild bundles the JSX, react-dom/server renders it).
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const dir = mkdtempSync(join(resolve('node_modules'), '.gen-'));
const out = join(dir, 'visuals.mjs');
await build({entryPoints: [resolve('engine/visuals.jsx')], bundle: true, format: 'esm', outfile: out, platform: 'node', jsx: 'transform', loader: {'.jsx': 'jsx'}, external: ['react', 'react-dom']});
const {GENERATORS, GEN_NAMES} = await import(pathToFileURL(out).href);
const React = (await import('react')).default;
const {renderToStaticMarkup} = await import('react-dom/server');
const draw = (gen, a, s, t = 1) => renderToStaticMarkup(React.createElement('svg', null, React.createElement(GENERATORS[gen], {a, s, w: 800, h: 600, t})));

test('new generators are registered', () => { assert.ok(GEN_NAMES.includes('ladder') && GEN_NAMES.includes('turn')); });

test('ladder shows rows, hides question answers until filled, draws delta arrows', () => {
  const props = {rows: [{a: '3', b: '1', r: '3'}, {a: '3', b: '0', r: '0'}, {a: '3', b: '-1', r: '-3', q: true}], delta: '-3'};
  const open = draw('ladder', props, {show: 3, fill: 0, arrows: 1});
  assert.match(open, /\?/);
  const filled = draw('ladder', props, {show: 3, fill: 1, arrows: 1});
  assert.ok(!/>\?</.test(filled) && filled.includes('\u22123'));
  assert.ok((open.match(/<text/g) || []).length >= 12);
});

test('turn arrow ends pointing at the negative after a half turn and never uses text below 26px', () => {
  const start = draw('turn', {v: 3}, {angle: 0});
  const end = draw('turn', {v: 3}, {angle: 1});
  const full = draw('turn', {v: 3}, {angle: 2});
  assert.ok(!full.includes('\u22123.0') && full.includes('>3<'));
  assert.ok(draw('turn', {v: 3}, {angle: 1, len: 6}).includes('\u22126'));
  assert.ok(start.includes('>3<') && end.includes('\u22123'));
  for (const m of (start + end).matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 26, `font ${m[1]}`);
});

test('matrixwarp generator renders live sheared grid, ghost rays, swing arcs, and eigenvector ruler >= 26px', () => {
  assert.ok(GEN_NAMES.includes('matrixwarp'));
  const warped = draw(
    'matrixwarp',
    { matrix: [[2, 1], [1, 2]], label: 'Shear' },
    { bloom: 1, warp: 1, ghosts: 1, arcs: 1, focusEigen: 0.9, ruler: 1 },
  );
  assert.ok(warped.includes('3x'));
  assert.ok(warped.includes('1x'));
  assert.ok(warped.includes('Shear'));
  for (const m of warped.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 26, `font ${m[1]}`);
});

test('comparisonbridge generator renders simile bridge and fused metaphor spotlight >= 26px', () => {
  assert.ok(GEN_NAMES.includes('comparisonbridge'));
  const arch = draw(
    'comparisonbridge',
    { left: 'RUNNER', right: 'LIGHTNING', bridgeWord: 'LIKE', label: 'Simile' },
    { show: 1, bridge: 1, fuse: 0, scan: 0 },
  );
  assert.ok(arch.includes('RUNNER') && arch.includes('LIGHTNING') && arch.includes('LIKE'));
  const fused = draw(
    'comparisonbridge',
    { left: 'CLASSROOM', right: 'BEEHIVE', label: 'Metaphor' },
    { show: 1, bridge: 0, fuse: 1, scan: 1 },
  );
  assert.ok(fused.includes('CLASSROOM') && fused.includes('BEEHIVE') && fused.includes('LIKE?'));
  for (const m of (arch + fused).matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 26, `font ${m[1]}`);
});

test('layoutmorph renders pieces in both layouts with dimension rulers >= 26px', () => {
  assert.ok(GEN_NAMES.includes('layoutmorph'));
  const props = {
    pieces: [
      {a: {x: 0, y: 3, w: 2, h: 2}, b: {x: 0, y: 0, w: 2, h: 2}, label: 'x\u00b2', color: 'gold'},
      {a: {x: 3, y: 3, w: 2, h: 1}, b: {x: 2, y: 0, w: 2, h: 1}, label: '2x', color: 'teal'},
    ],
    dims: [{from: [0, 0], to: [4, 0], side: 'top', text: 'x + 2', color: 'teal'}],
  };
  const heap = draw('layoutmorph', props, {m: 0, show: 2, dims: 0});
  const done = draw('layoutmorph', props, {m: 1, show: 2, dims: 1});
  assert.ok(heap.includes('x\u00b2') && done.includes('x + 2') && done.includes('2x'));
  assert.notEqual(heap, done);
  for (const mm of (heap + done).matchAll(/font-size=\"(\d+(?:\.\d+)?)\"/g)) assert.ok(Number(mm[1]) >= 26, `font ${mm[1]}`);
});

test('bags generator tips bags, spills groups of oranges and tags the group size >= 26px', () => {
  assert.ok(GEN_NAMES.includes('bags'));
  const closed = draw('bags', { groups: 3, per: 4 }, { show: 3, spill: 0, tag: 0 });
  const spilled = draw('bags', { groups: 3, per: 4 }, { show: 3, spill: 1, tag: 1 });
  assert.equal((closed.match(/<circle/g) || []).length, 0);
  assert.equal((spilled.match(/<circle/g) || []).length, 12);
  assert.ok(spilled.includes('>4<'));
  for (const m of spilled.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 26, `font ${m[1]}`);
});

test('numbered ladder checklists display spoken method labels, not undefined operands', () => {
  const rows = ['Common factor?', 'Four terms?', 'Expand to check'];
  const start = draw('ladder', {rows}, {show: 1});
  assert.match(start, /Common factor\?/);
  assert.doesNotMatch(start, /Four terms\?|undefined/);
  const done = draw('ladder', {rows}, {show: 3, hl: 2});
  assert.match(done, /Expand to check/);
  assert.doesNotMatch(done, /undefined/);
});

test('layoutmorph quarter turns preserve physical tile dimensions throughout the move', () => {
  const props = {pieces: [{a: {x: 0, y: 0, w: 4, h: 2}, b: {x: 5, y: 0, w: 2, h: 4}, quarterTurn: 1}]};
  const dimensions = (markup) => markup.match(/<rect [^>]*width="([^"]+)" height="([^"]+)"/).slice(1);
  const start = draw('layoutmorph', props, {m: 0});
  const middle = draw('layoutmorph', props, {m: 0.5});
  const end = draw('layoutmorph', props, {m: 1});
  assert.deepEqual(dimensions(start), dimensions(middle));
  assert.deepEqual(dimensions(start), dimensions(end));
  assert.match(end, /rotate\(90\)/);
});

test('rewind, liketerms, giftwrap, tilesplit, foilarcs, and reversereplay generators render >= 26px', () => {
  for (const name of ['rewind', 'liketerms', 'giftwrap', 'tilesplit', 'foilarcs', 'reversereplay']) {
    assert.ok(GEN_NAMES.includes(name), `missing ${name}`);
  }
  const outputs = [
    draw('rewind', { tiles: ['3', '×', '4', '=', '12'], swap: [4, 3, 0, 1, 2] }, { show: 5, swap: 1, spin: -300, mark: 'ok' }),
    draw('liketerms', {}, { hl: 0, roles: 1, merge: 1, repel: 1 }),
    draw('giftwrap', { variant: 'area' }, { wrap: 1 }),
    draw('giftwrap', { variant: 'box', terms: ['x²', '5x', '6'] }, { wrap: 0 }),
    draw('tilesplit', {}, { snip: 1, group: 1, factor: 1 }),
    draw('foilarcs', {}, { arcs: 4, terms: 4, merge: 1 }),
    draw('reversereplay', {}, { replay: 0.9 }),
  ];
  assert.ok(outputs[0].includes('REWIND'));
  assert.ok(outputs[1].includes('5x') && outputs[1].includes('Unlike repel'));
  assert.ok(outputs[2].includes('2x') && outputs[3].includes('x²'));
  assert.ok(outputs[4].includes('2x(x + 3)') && outputs[4].includes('1(x + 3)'));
  assert.ok(outputs[5].includes('5x'));
  assert.ok(outputs[6].includes('3 × 4 = 12'));
  for (const html of outputs) {
    for (const m of html.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 26, `font ${m[1]}`);
  }
});

test('layoutmorph cut removes corner piece and minus switches dimensions', () => {
  const props = {
    pieces: [
      { a: { x: 0, y: 0, w: 6, h: 4 }, b: { x: 0, y: 0, w: 6, h: 4 }, label: 'a²', color: 'teal' },
      { a: { x: 4, y: 4, w: 2, h: 2 }, b: { x: 4, y: 4, w: 2, h: 2 }, label: 'b²', color: 'gold', remove: true },
      { a: { x: 0, y: 4, w: 4, h: 2 }, b: { x: 0, y: 4, w: 4, h: 2 }, label: 'strip', color: 'gold', fadeOnMinus: true },
    ],
    dims: [{ from: [0, 0], to: [6, 0], side: 'top', text: 'x + 5' }],
    dimsMinus: [{ from: [0, 0], to: [6, 0], side: 'top', text: 'x − 4' }],
  };
  const before = draw('layoutmorph', props, { m: 0, cut: 0, minus: 0, dims: 1 });
  const after = draw('layoutmorph', props, { m: 0, cut: 1, minus: 1, dims: 1 });
  assert.ok(before.includes('b²') && !after.includes('b²'));
  assert.ok(after.includes('x − 4'));
});

test('syntax rail keeps all five word coordinates during prediction and latch motion', () => {
  const sample = (phase,progress) => draw('syntaxrail',{phase,enter:'springPin'},{progress});
  const words = (svg)=>[...svg.matchAll(/<text[^>]*x="([^\"]+)"[^>]*>(the|old|man|boats)<\/text>/g)].map(([,x,word])=>[Number(x),word]);
  const first = words(sample(0,1));
  assert.deepEqual(first.map(([,word])=>word),['the','old','man','the','boats']);
  for(const phase of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]) {
    assert.deepEqual(words(sample(phase,.25)),first);
    assert.deepEqual(words(sample(phase,1)),first);
  }
  assert.match(sample(1,1),/>NOUN</);
  assert.match(sample(4,1),/>NO VERB</);
  assert.match(sample(7,1),/rotate\(-6 /);
  assert.match(sample(0,1),/fill="#F3F0E8"/, 'word tiles must use the surface card colour, not an undefined token');
});

test('syntax rail revision phases show the roles, numbers and paraphrase without moving a tile', () => {
  const sample = (phase,progress) => draw('syntaxrail',{phase,enter:'baselineLock'},{progress});
  assert.match(sample(9,1),/>SUBJECT</);
  assert.match(sample(10,1),/>VERB</); assert.match(sample(10,0),/>NOUN</);
  assert.match(sample(11,1),/>OBJECT</);
  for (const n of ['1','2','3','4','5']) assert.match(sample(12,1),new RegExp(`>${n}<`));
  assert.match(sample(14,1),/>the older people</); assert.match(sample(14,1),/>the boats</);
});
