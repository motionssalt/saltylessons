import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { planMotion, resolveKineticWordTimes } from '../scripts/motion-plan.mjs';
import { ambient, KINETIC_STYLES, secondaryLag } from '../engine/presets.mjs';

const tmpDir = mkdtempSync(join(resolve('node_modules'), '.kinetic-'));
const outFile = join(tmpDir, 'kinetic.mjs');
await esbuild.build({
  entryPoints: [resolve('engine/kinetic.jsx')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'transform',
  loader: { '.jsx': 'jsx' },
  outfile: outFile,
  external: ['react', 'react-dom'],
});
const { KineticText } = await import(pathToFileURL(outFile).href);
test.after(() => {
  rmSync(tmpDir, { recursive: true, force: true });
});

test('KineticText renders all 5 styles with phone-safe font floor >= 42px and emphasis highlights', () => {
  for (const style of KINETIC_STYLES) {
    const html = renderToStaticMarkup(
      React.createElement(
        'svg',
        null,
        React.createElement(KineticText, {
          a: {
            kind: 'kinetic',
            text: 'Slope equals rise over run',
            kineticStyle: style,
            emphasis: ['rise', 'run'],
            wordTimes: [0.2, 0.5, 0.8, 1.1, 1.4],
          },
          w: 1400,
          h: 260,
          tScene: 2.0,
          startSec: 0.2,
        }),
      ),
    );
    assert.match(html, new RegExp(`data-kinetic-style="${style}"`));
    assert.match(html, /Rise|rise/);
    assert.match(html, /run/);
    // Ensure every text font-size is >= 42 px
    const sizes = [...html.matchAll(/font-size="([0-9.]+)"/g)].map((m) => Number(m[1]));
    assert.ok(sizes.length === 5, `expected 5 word elements for ${style}, got ${sizes.length}`);
    assert.ok(sizes.every((s) => s >= 42), `font floor violated for ${style}: ${sizes}`);
    // Emphasis highlight sweep bar rendered
    assert.match(html, /<line /);
  }
});

test('KineticText hides words before their aligned word timestamp', () => {
  const htmlEarly = renderToStaticMarkup(
    React.createElement(
      'svg',
      null,
      React.createElement(KineticText, {
        a: {
          kind: 'kinetic',
          text: 'Alpha Beta Gamma',
          wordTimes: [0.5, 1.5, 2.5],
        },
        w: 1200,
        h: 200,
        tScene: 0.8,
        startSec: 0.5,
      }),
    ),
  );
  assert.match(htmlEarly, /Alpha/);
  assert.doesNotMatch(htmlEarly, /Beta/);
  assert.doesNotMatch(htmlEarly, /Gamma/);
});

test('KineticText proportional spacing keeps emphasized and symbol words separated', () => {
  const estW = (t, fs, emph) => {
    let u = 0;
    for (const ch of t) {
      if ("ilI!.,:;·|'".includes(ch)) u += 0.28;
      else if ('fjrt1/()-'.includes(ch)) u += 0.40;
      else if ('mwMWGOQ@%→←↔÷×+='.includes(ch)) u += 0.78;
      else if (ch >= 'A' && ch <= 'Z') u += 0.68;
      else u += 0.56;
    }
    return u * fs * (emph ? 1.08 : 1.0);
  };
  const cases = [
    { text: '3 ÷ 1/2 gets BIGGER?', emphasis: ['BIGGER'], w: 1766, h: 367 },
    { text: 'Tiny fraction → MORE copies', emphasis: ['MORE'], w: 1690, h: 324 },
    { text: 'How many fit inside?', emphasis: ['fit', 'inside'], w: 950, h: 499 },
  ];
  for (const c of cases) {
    const html = renderToStaticMarkup(
      React.createElement(
        'svg',
        null,
        React.createElement(KineticText, {
          a: { kind: 'kinetic', text: c.text, emphasis: c.emphasis, kineticStyle: 'beatPop' },
          w: c.w,
          h: c.h,
          tScene: 5,
          startSec: 0,
        }),
      ),
    );
    const emSet = new Set(c.emphasis.map((s) => s.toLowerCase()));
    const words = [...html.matchAll(/<text[^>]*\sx="([^"]+)"[^>]*\sy="([^"]+)"[^>]*\sfont-size="([^"]+)"[^>]*>([^<]+)<\/text>/g)]
      .map((m) => ({
        x: Number(m[1]),
        y: Number(m[2]),
        fs: Number(m[3]),
        t: m[4],
        emph: emSet.has(m[4].toLowerCase().replace(/[^a-z0-9]/g, '')),
      }));
    for (let i = 1; i < words.length; i++) {
      if (Math.abs(words[i].y - words[i - 1].y) > 5) continue;
      const a = words[i - 1];
      const b = words[i];
      const edgeGap = (b.x - estW(b.t, b.fs, b.emph) / 2) - (a.x + estW(a.t, a.fs, a.emph) / 2);
      const minEdge = Math.min(a.fs, b.fs) * 0.25;
      assert.ok(edgeGap >= minEdge, `"${a.t}" and "${b.t}" too close in "${c.text}": edgeGap=${edgeGap.toFixed(1)} < ${minEdge.toFixed(1)}`);
    }
  }
});

test('ambient drift provides parallax vectors and secondaryLag eases smoothly', () => {
  const a1 = ambient(0);
  const a2 = ambient(4.2);
  assert.ok(a1.drift !== a2.drift);
  assert.ok(typeof a1.driftX === 'number' && typeof a1.driftY === 'number');
  assert.equal(secondaryLag(0.02), 0);
  assert.ok(secondaryLag(0.2) > 0 && secondaryLag(0.2) < 1);
  assert.equal(secondaryLag(1.0), 1);
});

test('resolveKineticWordTimes binds spoken words from alignment JSON', () => {
  const words = [
    { word: 'Watch', start: 0.1, end: 0.3 },
    { word: 'the', start: 0.3, end: 0.4 },
    { word: 'slope', start: 0.45, end: 0.8 },
    { word: 'drop', start: 0.9, end: 1.2 },
    { word: 'to', start: 1.2, end: 1.3 },
    { word: 'zero', start: 1.35, end: 1.7 },
  ];
  const wt = resolveKineticWordTimes(
    { kind: 'kinetic', text: 'slope drop zero', start: 0.4 },
    words,
  );
  assert.deepEqual(wt, [0.41, 0.86, 1.31]);
});

test('planMotion produces automated motion energy report per scene', () => {
  const scenes = [
    {
      heading: 'Hook',
      seconds: 6,
      camera: 'zoomFocus',
      transition: 'zoomThrough',
      alignment: {
        words: [
          { word: 'Speed', start: 0.2, end: 0.5 },
          { word: 'is', start: 0.5, end: 0.6 },
          { word: 'slope', start: 0.7, end: 1.1 },
          { word: 'right', start: 1.2, end: 1.5 },
          { word: 'here', start: 1.6, end: 2.0 },
        ],
      },
      actions: [
        {
          kind: 'kinetic',
          text: 'Speed is slope',
          emphasis: ['Speed', 'slope'],
          carryId: 'eq1',
          start: 0.2,
          pop: true,
        },
        {
          kind: 'visual',
          gen: 'graph2',
          start: 1.8,
          keyTimes: [{ t: 2.4, set: { tangent: 1 } }, { t: 4.0, set: { zoom: 20 } }],
        },
      ],
    },
    {
      heading: 'Carry',
      seconds: 5,
      camera: 'pushIn',
      transition: 'matchCut',
      actions: [
        { kind: 'kinetic', text: 'slope', carryId: 'eq1', start: 0.2, emphasis: ['slope'] },
        { kind: 'math', tex: 'm=2', start: 1.6, steady: true },
      ],
    },
  ];
  const { errors, report } = planMotion(scenes);
  assert.deepEqual(errors, []);
  assert.equal(report.scenes.length, 2);
  assert.ok(report.avgEnergyScore >= 60, `expected energetic score >= 60, got ${report.avgEnergyScore}`);
  assert.equal(report.scenes[0].hasCarryOut, true);
  assert.equal(report.scenes[1].hasCarryIn, true);
  assert.equal(report.scenes[0].hasParallax, true);
  assert.deepEqual(report.scenes[0].emphasisWords, ['Speed', 'slope']);
  assert.ok(report.scenes[0].eventsPer10s > 5);
  assert.ok(typeof report.scenes[0].longestStillnessSec === 'number');
});
