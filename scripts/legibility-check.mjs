// G4: automated frame-text, stroke, and KEEP-THIS ban scanner across rendered LessonBoard SVG frames.
import { build } from 'esbuild';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FLOORS } from '../engine/theme.mjs';
import { mathSvg } from './math.mjs';

let cachedBoardLoader = null;

async function loadBoardComponent() {
  if (cachedBoardLoader) return cachedBoardLoader;
  const dir = mkdtempSync(join(resolve('node_modules'), '.leg-'));
  const stubFile = join(dir, 'remotion-stub.mjs');
  writeFileSync(
    stubFile,
    `
    const state = (globalThis.__SALTY_MOCK_REMOTION__ = globalThis.__SALTY_MOCK_REMOTION__ || { frame: 0, cfg: { fps: 30, width: 1920, height: 1080, durationInFrames: 300 } });
    export function __setMockRemotion(frame, cfg) { state.frame = frame; state.cfg = cfg; }
    export function useCurrentFrame() { return state.frame; }
    export function useVideoConfig() { return state.cfg; }
    export function AbsoluteFill({ children }) { return children; }
    export function delayRender() { return 0; }
    export function continueRender() {}
    export function staticFile(p) { return p; }
    `,
  );
  const out = join(dir, 'board.mjs');
  await build({
    entryPoints: [resolve('engine/board.jsx')],
    bundle: true,
    format: 'esm',
    outfile: out,
    platform: 'node',
    jsx: 'transform',
    loader: { '.jsx': 'jsx' },
    external: ['react', 'react-dom', 'three'],
    plugins: [
      {
        name: 'remotion-stub',
        setup(b) {
          b.onResolve({ filter: /^remotion$/ }, () => ({ path: stubFile }));
        },
      },
    ],
  });
  const mod = await import(pathToFileURL(out).href);
  const remotion = await import(pathToFileURL(stubFile).href);
  const React = (await import('react')).default;
  const { renderToStaticMarkup } = await import('react-dom/server');
  cachedBoardLoader = { LessonBoard: mod.LessonBoard, __setMockRemotion: remotion.__setMockRemotion, React, renderToStaticMarkup };
  rmSync(dir, { recursive: true, force: true });
  return cachedBoardLoader;
}

function parseTransformScale(tr) {
  if (!tr) return 1;
  let sx = 1;
  for (const m of tr.matchAll(/scale\(\s*([+-]?[0-9.eE-]+)(?:\s*[,\s]\s*([+-]?[0-9.eE-]+))?\s*\)/g)) {
    const a = Math.abs(Number(m[1]));
    const b = m[2] != null ? Math.abs(Number(m[2])) : a;
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) sx *= Math.min(a, b);
  }
  return sx;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`));
  return m ? m[1] : null;
}

function styleVal(tag, prop) {
  const st = attr(tag, 'style');
  if (!st) return null;
  const m = st.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i'));
  return m ? m[1].trim() : null;
}

// Walks rendered SVG markup with a nested scale stack (SVG viewBox -> w/h and group transform scale)
export function auditSvgMarkup(markup, ctxLabel = '') {
  const errors = [];
  if (/KEEP THIS/i.test(markup)) {
    errors.push(`${ctxLabel}: banned "KEEP THIS" recap card found`);
  }

  const stack = [{ scale: 1, tag: 'root', role: '' }];
  const tokRe = /<\/?([a-zA-Z0-9:-]+)([^>]*)>/g;
  let m;
  while ((m = tokRe.exec(markup)) !== null) {
    const full = m[0];
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const isClose = full.startsWith('</');
    const selfClose = full.endsWith('/>');

    if (isClose) {
      if (stack.length > 1) stack.pop();
      continue;
    }

    const parent = stack[stack.length - 1];
    let scale = parent.scale;
    let role = attr(attrs, 'data-role') ?? parent.role;

    if (tag === 'svg') {
      const vb = attr(attrs, 'viewBox');
      const w = Number(attr(attrs, 'width'));
      const h = Number(attr(attrs, 'height'));
      if (vb && Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          scale *= Math.min(w / parts[2], h / parts[3]);
        }
      }
      if (role === 'equation' && Number.isFinite(h)) {
        const eqPx = h * parent.scale;
        if (eqPx < FLOORS.minEquation - 1) {
          // Only warn/fail if an equation SVG itself is noticeably tiny; single-line math boxes can be checked here
          errors.push(`${ctxLabel}: equation box too short (${eqPx.toFixed(1)}px < ${FLOORS.minEquation}px)`);
        }
      }
    }

    const tr = attr(attrs, 'transform');
    if (tr) scale *= parseTransformScale(tr);

    if (tag === 'text' || tag === 'tspan') {
      const fsRaw = attr(attrs, 'font-size') ?? styleVal(attrs, 'font-size');
      if (fsRaw != null) {
        const fsNum = parseFloat(fsRaw);
        if (Number.isFinite(fsNum) && fsNum > 0) {
          const eff = fsNum * scale;
          const op = Number(attr(attrs, 'opacity') ?? 1);
          if (op > 0.05 && eff < FLOORS.minText - 0.5) {
            errors.push(`${ctxLabel}: text effective fontSize ${eff.toFixed(1)}px < ${FLOORS.minText}px floor (raw=${fsNum}, scale=${scale.toFixed(2)})`);
          }
          if (op > 0.05 && role === 'label' && eff < FLOORS.minLabel - 0.5) {
            errors.push(`${ctxLabel}: label effective fontSize ${eff.toFixed(1)}px < ${FLOORS.minLabel}px floor (raw=${fsNum}, scale=${scale.toFixed(2)})`);
          }
        }
      }
    }

    if (['line', 'path', 'circle', 'rect', 'polygon', 'ellipse'].includes(tag)) {
      const stroke = attr(attrs, 'stroke');
      const swRaw = attr(attrs, 'stroke-width');
      const op = Number(attr(attrs, 'opacity') ?? attr(attrs, 'stroke-opacity') ?? 1);
      if (stroke && stroke !== 'none' && swRaw != null && op > 0.1 && role !== 'accent') {
        const swNum = parseFloat(swRaw);
        if (Number.isFinite(swNum) && swNum > 0) {
          const effSw = swNum * scale;
          // PenTip ring / tiny decorative window line check avoided by data-role="accent"; real strokes must be >= 3px (allow subtle 2.5px in small inset math lines)
          if (effSw < FLOORS.minGraphStroke - 0.25 && swNum > 0.2 && !tag.includes('defs')) {
            errors.push(`${ctxLabel}: ${tag} stroke effective width ${effSw.toFixed(2)}px < ${FLOORS.minGraphStroke}px (raw=${swNum}, scale=${scale.toFixed(2)})`);
          }
        }
      }
    }

    if (!selfClose) {
      stack.push({ scale, tag, role });
    }
  }

  return [...new Set(errors)];
}

export async function checkLessonLegibility(lesson, { format = 'long' } = {}) {
  const { LessonBoard, __setMockRemotion, React, renderToStaticMarkup } = await loadBoardComponent();
  const scenes = lesson.formats?.[format] ?? [];
  const vertical = format === 'teaser';
  const width = vertical ? 1080 : 1920;
  const height = vertical ? 1920 : 1080;
  const fps = 30;
  const allErrors = [];
  let framesScanned = 0;

  for (let si = 0; si < scenes.length; si++) {
    const rawScene = scenes[si];
    const scene = { ...rawScene, actions: (rawScene.actions ?? []).map((a) => ({ ...a, ...(a.tex ? { math: mathSvg(a.tex) } : {}) })) };
    const durationInFrames = Math.max(30, Math.round((scene.seconds ?? 4) * fps));
    // Sample mid-point of each action + scene settled frame
    const sampleFrames = new Set([Math.max(12, Math.round(durationInFrames * 0.72))]);
    for (const a of scene.actions ?? []) {
      const sSec = a.start ?? 0;
      sampleFrames.add(Math.min(durationInFrames - 12, Math.max(12, Math.round((sSec + 0.9) * fps))));
    }
    for (const f of sampleFrames) {
      __setMockRemotion(f, { fps, width, height, durationInFrames });
      const html = renderToStaticMarkup(
        React.createElement(LessonBoard, {
          scene,
          vertical,
          index: si,
          total: scenes.length,
          themeName: lesson.theme ?? 'light',
        }),
      );
      framesScanned++;
      const errs = auditSvgMarkup(html, `${format}/scene-${si} ("${scene.heading}") @f${f}`);
      allErrors.push(...errs);
    }
    const hasUnresolvedKeys = (scene.actions ?? []).some((a) => !a.keyTimes && (a.keys ?? []).some((k) => k && k.t == null));
    if (hasUnresolvedKeys) {
      const settledScene = {
        ...scene,
        actions: (scene.actions ?? []).map((a) => {
          if (!(a.keys ?? []).length) return a;
          const merged = { ...(a.init ?? {}) };
          for (const k of a.keys) Object.assign(merged, k.set ?? {});
          return { ...a, init: merged, keyTimes: [] };
        }),
      };
      const fEnd = Math.max(12, durationInFrames - 15);
      __setMockRemotion(fEnd, { fps, width, height, durationInFrames });
      const htmlEnd = renderToStaticMarkup(
        React.createElement(LessonBoard, {
          scene: settledScene,
          vertical,
          index: si,
          total: scenes.length,
          themeName: lesson.theme ?? 'light',
        }),
      );
      framesScanned++;
      allErrors.push(...auditSvgMarkup(htmlEnd, `${format}/scene-${si} ("${scene.heading}") @settled`));
    }
  }
  return { errors: [...new Set(allErrors)], framesScanned };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slug = process.argv[2];
  if (!slug) {
    console.error('Usage: node scripts/legibility-check.mjs <slug>');
    process.exit(2);
  }
  const lesson = JSON.parse(readFileSync(`lessons/${slug}/lesson.json`, 'utf8'));
  let failed = false;
  for (const fmt of Object.keys(lesson.formats ?? {})) {
    const res = await checkLessonLegibility(lesson, { format: fmt });
    console.log(`legibility ${slug}/${fmt}: scanned ${res.framesScanned} frames, ${res.errors.length} errors`);
    if (res.errors.length) {
      failed = true;
      for (const e of res.errors) console.error(' -', e);
    }
  }
  if (failed) process.exit(1);
}
