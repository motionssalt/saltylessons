import {transitionFrame} from './round6-transitions.mjs';
import {moveTransform, ENTRANCES, EXITS} from './round6-motion.mjs';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FLOORS, FONTS, FONT_FILES, applyTheme, theme } from './theme.mjs';
import { EASE_EDITORIAL, EASE_MORPH, ambient, entranceKindFor, park } from './presets.mjs';
import { glyphs, strokeTipAt } from './strokes.mjs';
import { Visual } from './visuals.jsx';
import { Scene3D } from './scene3d.jsx';
import { KineticText } from './kinetic.jsx';
import { DynamicBackground, FocusMomentOverlay, computeFocusState } from './backgrounds.jsx';
import { DnyxRecipe } from './dnyx-recipes.jsx';
import { stateAt } from './keys.mjs';
import { Story, StoryNumberLine, StoryProp } from './stories.jsx';
import {
  clamp,
  computeCamera,
  computeImpact,
  easeInOutCubic,
  easeNaturalStroke,
  entranceTransform,
  exitTransform,
  solveSpring,
} from './motion.mjs';

export { theme };

function FontFaces() {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_FILES.map(([fam, wt, st]) => document.fonts.load(`${st} ${wt} 32px '${fam}'`)))
      .catch(() => {})
      .finally(() => continueRender(handle));
  }, [handle]);
  const css = FONT_FILES.map(([fam, wt, st, file]) => `@font-face{font-family:'${fam}';font-weight:${wt};font-style:${st};src:url(${staticFile(`fonts/${file}.woff2`)}) format('woff2');font-display:block}`).join('');
  return <style>{css}</style>;
}

function PenTip({ x, y, color, r = 5 }) {
  return (
    <g pointerEvents="none" data-role="accent">
      <circle cx={x} cy={y} r={r * 2.8} fill={color} opacity={0.22} />
      <circle cx={x} cy={y} r={r * 1.5} fill={color} opacity={0.48} />
      <circle cx={x} cy={y} r={r} fill="#ffffff" stroke={color} strokeWidth={2} />
    </g>
  );
}

function Stroke({ text, p, w, h, color }) {
  const { width, strokes } = glyphs(text);
  const s = Math.min(w / Math.max(1, width), h / 48);
  const x = (w - width * s) / 2;
  const y = h * 0.63;
  const curvedP = easeNaturalStroke(p);
  const tip = p > 0.01 && p < 0.99 ? strokeTipAt(strokes, curvedP) : null;

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {strokes.map((st, i) => {
        const q = clamp(curvedP * strokes.length - i);
        if (q <= 0) return null;
        return (
          <path
            key={i}
            transform={`translate(${st.x} 0)`}
            d={st.d}
            fill="none"
            stroke={color}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - q}
          />
        );
      })}
      {tip && <PenTip x={tip.x} y={tip.y} color={color} r={2.4 / Math.max(0.4, s)} />}
    </g>
  );
}

function Formula({ math, p, w, h, color, seed }) {
  const [vx, vy, mw, mh] = math.view;
  const s = Math.min(w / mw, (h * 0.88) / mh);
  const ww = mw * s;
  const hh = mh * s;
  const glyphsList = math.glyphs;

  if (!glyphsList || glyphsList.length === 0) {
    return (
      <g color={color}>
        <defs>
          <clipPath id={seed}>
            <rect x={(w - ww) / 2} y={0} width={ww * p} height={h} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${seed})`}>
          <svg
            data-role="equation"
            x={(w - ww) / 2}
            y={(h - hh) / 2}
            width={ww}
            height={hh}
            viewBox={`${vx} ${vy} ${mw} ${mh}`}
            dangerouslySetInnerHTML={{ __html: math.body }}
          />
        </g>
      </g>
    );
  }

  const n = glyphsList.length;
  const curvedP = easeNaturalStroke(p);
  const activeIdx = Math.min(n - 1, Math.floor(curvedP * n));
  const activeGlyph = glyphsList[activeIdx];
  const tipVisible = p > 0.01 && p < 0.99 && activeGlyph;

  return (
    <g color={color}>
      <svg
        data-role="equation"
        x={(w - ww) / 2}
        y={(h - hh) / 2}
        width={ww}
        height={hh}
        viewBox={`${vx} ${vy} ${mw} ${mh}`}
        overflow="visible"
      >
        {glyphsList.map((g, i) => {
          const gp = clamp(curvedP * n - i);
          if (gp <= 0) return null;
          const popScale = gp < 1 ? 0.8 + 0.25 * Math.sin((gp * Math.PI) / 1.4) + 0.2 * gp : 1;
          const [a, b, c, d, e, f] = g.matrix;
          return (
            <g
              key={i}
              opacity={clamp(gp * 1.4)}
              transform={`translate(${g.cx} ${g.cy}) scale(${popScale}) translate(${-g.cx} ${-g.cy})`}
            >
              <g
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0"
                transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}
                dangerouslySetInnerHTML={{ __html: g.html }}
              />
            </g>
          );
        })}
        {tipVisible && (
          <PenTip
            x={activeGlyph.cx + 28}
            y={activeGlyph.cy + 28}
            color={color}
            r={Math.max(40, mw * 0.011)}
          />
        )}
      </svg>
    </g>
  );
}

function Diagram({ a, p, frame, fps, scale = 1 }) {
  const c = theme[a.color] ?? theme.teal;
  const swMin = Math.max(5, Math.ceil(3.6 / Math.max(0.18, scale)));
  const v = {
    fill: 'none',
    stroke: c,
    strokeWidth: swMin,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  const reveal = { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - easeInOutCubic(p) };
  const label = { fill: theme.ink, fontFamily: FONTS.display, fontWeight: '700', fontSize: 36, textAnchor: 'middle' };

  switch (a.kind) {
    case 'cancel':
    case 'cross':
      return (
        <g {...v}>
          <path d="M90 145 L630 65" {...reveal} />
          {a.kind === 'cross' && <path d="M90 65 L630 145" {...reveal} />}
        </g>
      );
    case 'circle':
      return <ellipse {...v} {...reveal} cx="360" cy="110" rx="330" ry="104" />;
    case 'underline':
      return <path {...v} strokeWidth={Math.max(9, Math.ceil(4.5 / Math.max(0.18, scale)))} {...reveal} d="M90 155 Q360 146 630 151" />;
    case 'highlight':
      return (
        <rect
          x="70"
          y="60"
          rx="18"
          width={580 * easeInOutCubic(p)}
          height="95"
          fill={c}
          opacity=".22"
        />
      );
    case 'arrow':
    case 'pointer':
      return (
        <path
          {...v}
          {...reveal}
          d={
            a.kind === 'pointer'
              ? 'M120 180 L520 55 M478 50 L520 55 L482 88'
              : 'M90 110 H635 M600 83 L635 110 L600 137'
          }
        />
      );
    case 'numberLine':
      return <StoryNumberLine a={a} p={p} theme={theme} />;
    case 'graph': {
      const pts = a.points ?? [
        [-3, 2],
        [-2, 0],
        [-1, -1],
        [0, -1.4],
        [1, -1],
        [2, 0],
        [3, 2],
      ];
      return (
        <g>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${120 + i * 60} 15 v180 M120 ${i * 25} h480`} stroke={theme.line} strokeWidth={Math.max(4, Math.ceil(3.4 / Math.max(0.18, scale)))} />
          ))}
          <path d="M120 105 H610 M360 195 V12" stroke={theme.ink} strokeWidth={Math.max(5, Math.ceil(3.8 / Math.max(0.18, scale)))} />
          <path
            d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${360 + x * 32} ${105 - y * 32}`).join(' ')}
            {...v}
            {...reveal}
          />
        </g>
      );
    }
    case 'geometry':
      return (
        <g>
          <path d="M220 177 H500 L220 35 Z" {...v} {...reveal} />
          <path d="M220 150 H246 V177" stroke={theme.ink} strokeWidth={Math.max(4, Math.ceil(3.4 / Math.max(0.18, scale)))} fill="none" />
          <text x="360" y="211" {...label}>
            base
          </text>
          <text x="165" y="121" {...label}>
            height
          </text>
        </g>
      );
    case 'diagram':
    case 'swap': {
      const words = a.words ?? ['YOU', 'ARE', 'READY'];
      const ep = easeInOutCubic(p);
      const lift = Math.sin(Math.PI * ep) * -44;
      return (
        <g>
          {words.slice(0, 3).map((w, i) => {
            const tx = a.kind === 'swap' && i < 2 ? 12 + 238 * (i + (i === 0 ? ep : -ep)) : 12 + 238 * i;
            const ty = a.kind === 'swap' && i < 2 ? 85 + (i === 0 ? lift : -lift * 0.72) : 85;
            return (
              <g key={i} transform={`translate(${tx} ${ty})`}>
                <rect width="198" height="74" rx="16" fill={i === 1 ? theme.surface : theme.navy} stroke={c} strokeWidth="3.5" />
                <text x="99" y="48" {...label} style={{ fontSize: Math.max(30, Math.min(36, Math.round(168 / Math.max(4, w.length * 0.58)))) }}>
                  {w}
                </text>
              </g>
            );
          })}
          {a.kind === 'diagram' && <path d="M105 84 V42 H550 V84 M325 42 V84" {...v} {...reveal} />}
        </g>
      );
    }
    case 'story':
      return a.prop && a.prop !== 'car' ? (
        <StoryProp p={p} prop={a.prop} theme={theme} a={a} />
      ) : (
        <Story p={p} reverse={a.reverse} theme={theme} a={a} />
      );
    case 'countdown': {
      const totalSecs = a.seconds ?? 4;
      const done = p >= 1;
      const rem = Math.max(0, Math.ceil(totalSecs * (1 - p)));
      const secTick = (totalSecs * p) % 1;
      const tickPop = 1 + 0.14 * Math.exp(-secTick * 8);
      // Clean exit / completion burst instead of freezing on (0)
      const doneFade = done ? clamp(1 - (frame - Math.round(((a.start ?? 0) + totalSecs) * fps)) / 12) : 1;
      if (doneFade <= 0.01) return null;
      return (
        <g opacity={doneFade}>
          <circle cx="360" cy="110" r="76" stroke={theme.line} strokeWidth="6" fill="none" />
          <circle cx="360" cy="110" r="76" {...v} strokeWidth="6" {...reveal} />
          <g transform={`translate(360 110) scale(${done ? 1.12 : tickPop}) translate(-360 -110)`}>
            <text {...label} x="360" y="128" style={{ fontSize: done ? 36 : 54, fontWeight: 700, fill: done ? theme.gold : theme.ink }}>
              {done ? 'TIME' : rem}
            </text>
          </g>
        </g>
      );
    }
    default:
      return null;
  }
}

export function computeActionBounds(scene, a, i, width, height, vertical) {
  const pad = vertical ? 88 : 128;
  const w = width - 2 * pad;
  const contentTop = vertical ? 250 : 196;
  const contentH = vertical ? 1290 : 690; // content ends at 886 px of 1080 (82 %): the bottom 18 % stays clear of player bars

  if (a.pos) {
    const px = pad + (a.pos.x ?? 0) * w;
    const py = contentTop + (a.pos.y ?? 0) * contentH;
    const pw = (a.pos.w ?? 1) * w;
    const ph = (a.pos.h ?? 0.5) * contentH;
    return { x: px, y: py, w: pw, h: ph };
  }

  if (scene.layout === 'split' && scene.actions.length >= 2) {
    if (i === 0) {
      return vertical
        ? { x: pad, y: contentTop, w, h: contentH * 0.46 }
        : { x: pad, y: contentTop + 20, w: w * 0.54, h: contentH - 40 };
    }
    const rightCount = scene.actions.length - 1;
    const slotH = (vertical ? contentH * 0.50 : contentH) / rightCount;
    return vertical
      ? { x: pad, y: contentTop + contentH * 0.50 + (i - 1) * slotH, w, h: slotH * 0.86 }
      : { x: pad + w * 0.58, y: contentTop + (i - 1) * slotH, w: w * 0.42, h: slotH * 0.86 };
  }

  const slot = contentH / scene.actions.length;
  return { x: pad, y: contentTop + i * slot, w, h: slot * 0.84, slot };
}

export function RenderActionContent({ a, p: p0, bounds, index, i, fps, frame, scene }) {
  const isText = ['write', 'math', 'equation'].includes(a.kind);
  const color = theme[a.color] ?? theme.ink;
  const { w, h, slot = h / 0.84 } = bounds;
  let p = p0;
  const tScene = frame / fps;
  const resolvedKeys = a.keyTimes ?? (Array.isArray(a.keys) ? a.keys.filter((k) => k && k.t != null) : undefined);
  const st = (resolvedKeys && resolvedKeys.length) || a.init ? stateAt(a.init, resolvedKeys ?? [], tScene) : null;
  if (a.kind === 'visual') return <Visual a={a} s={st ?? {}} w={w} h={h} t={tScene} />;
  if (a.kind === 'scene3d') return <Scene3D a={{ ...(a.props ?? {}), ...a }} s={st ?? {}} w={w} h={h} />;
  if (a.kind === 'kinetic') return <KineticText a={a} w={w} h={h} tScene={tScene} startSec={a.start ?? 0} />;
  if (a.kind === 'recipe') return <DnyxRecipe recipe={a.recipe} params={{ ...(a.props ?? {}), ...a }} p={p} bounds={bounds} frame={frame} fps={fps} />;
  if (st && st.reveal != null) p = clamp(st.reveal);
  const carry = a.kind === 'equation' && a.carry && p < 1;

  if (a.kind === 'write') {
    const sh = Math.min(h, verticalHeightClamp(h, scene));
    return (
      <g transform={`translate(0 ${(h - sh) / 2})`}>
        <Stroke text={a.text} p={p} w={w} h={sh} color={color} />
      </g>
    );
  }
  if (isText) {
    return (
      <>
        <Formula math={a.math} p={p} w={w} h={Math.min(h * 0.95, 240)} color={color} seed={`formula-${index}-${i}`} />
        {carry ? (
          <text
            fill={theme.teal}
            textAnchor="middle"
            fontSize={Math.max(64, Math.min(80, h * 0.45))}
            x={w * (0.7 - 0.4 * p)}
            y={h * 0.48 + (a.sourceRow - i) * slot * (1 - p)}
            opacity={clamp(p * 8) * clamp((1 - p) * 8)}
          >
            {a.carry}
          </text>
        ) : null}
      </>
    );
  }
  const isPersonZoom = a.kind === 'story' && a.prop === 'person' && (a.reaction ?? 'walk') !== 'walk';
  const isCompactProp =
    (a.kind === 'story' && ['person', 'money', 'coin', 'clock', 'scales'].includes(a.prop)) ||
    ['countdown', 'geometry'].includes(a.kind);
  const vb =
    isPersonZoom && w / Math.max(1, h) < 1.8
      ? "220 12 280 208"
      : isCompactProp && w / Math.max(1, h) < 2.2
        ? "150 0 420 220"
        : "0 0 720 220";
  return (
    <svg x="0" y="0" width={w} height={h} viewBox={vb} overflow="visible">
      <Diagram a={a} p={p} frame={frame} fps={fps} scale={Math.min(w / 720, h / 220)} />
    </svg>
  );
}


function slotGroupFor(kind) {
  if (["recipe", "visual", "scene3d", "graph", "plot", "diagram", "card", "table", "bars"].includes(kind)) return "stage";
  if (["math", "equation"].includes(kind)) return "eq";
  if (kind === "kinetic") return "headline";
  return null;
}

function boundsOverlapRatio(a, b) {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = ix * iy;
  const minArea = Math.min(a.w * a.h, b.w * b.h);
  return minArea > 0 ? inter / minArea : 0;
}

export function shouldSwapSlot(prevKind, nextKind, prevBounds, nextBounds) {
  const g1 = slotGroupFor(prevKind);
  const g2 = slotGroupFor(nextKind);
  if (!g1 || g1 !== g2) return false;
  return boundsOverlapRatio(prevBounds, nextBounds) >= 0.4;
}

function verticalHeightClamp(h) {
  return Math.min(h, 170);
}

export function LessonBoard({ scene, prevScene = null, vertical, index, total, themeName = 'light', accentPreset = null, carryOutIds = new Set(), carryInIds = new Set(), continuesOut = false }) {
  const sceneBgType = typeof scene.background === 'string' ? scene.background : scene.background?.type;
  const effectiveTheme = scene.theme ?? (sceneBgType === 'darkStage' ? 'dark' : themeName);
  applyTheme(effectiveTheme, scene.accent ?? accentPreset);
  const f = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const heading = scene.heading;
  const pad = vertical ? 88 : 128;
  const w = width - 2 * pad;
  if (scene.slate) {
    // Chapter slate (Appendix A 3.5): quiet 1.5-2.5 s card between concepts, canvas and dot grid stay pinned.
    const e = EASE_EDITORIAL(f / (0.6 * fps));
    const out = f > durationInFrames - 9 ? 1 - (f - (durationInFrames - 9)) / 9 : 1;
    const titleSize = Math.min(vertical ? 92 : 112, (width - 2 * pad) / (Math.max(10, scene.slate.title.length) * 0.5));
    return (
      <AbsoluteFill style={{ background: theme.navy, fontFamily: FONTS.sans, overflow: 'hidden' }}>
        <FontFaces />
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <pattern id="board-grid" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.5" fill={theme.dot} /></pattern>
            <radialGradient id="board-glow" cx="50%" cy="45%" r="65%"><stop offset="0%" stopColor={theme.glow} /><stop offset="100%" stopColor={theme.navyDeep} /></radialGradient>
          </defs>
          <rect width={width} height={height} fill={theme.navy} />
          <rect width={width} height={height} fill="url(#board-glow)" opacity={theme.isLight ? 0.9 : 0.65} />
          <rect width={width} height={height} fill="url(#board-grid)" opacity={theme.isLight ? 1 : 0.35} />
          <g opacity={clamp(out)}>
            <text x={width / 2} y={height / 2 - titleSize * 0.9 + 14 * (1 - e)} textAnchor="middle" fill={theme.gold} fontFamily={FONTS.sans} fontWeight="600" fontSize={30} letterSpacing="8" opacity={e}>{scene.slate.kicker ?? `N\u00B0 ${String(index + 1).padStart(2, '0')}`}</text>
            <text x={width / 2} y={height / 2 + titleSize * 0.2 + 22 * (1 - e)} textAnchor="middle" fill={theme.ink} fontFamily={FONTS.display} fontWeight="700" fontStyle="italic" fontSize={titleSize} opacity={e}>{scene.slate.title}</text>
            <line x1={width / 2 - 90 * e} y1={height / 2 + titleSize * 0.2 + 56} x2={width / 2 + 90 * e} y2={height / 2 + titleSize * 0.2 + 56} stroke={theme.gold} strokeWidth="5" strokeLinecap="round" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Purposeful directional scene entrance/exit with kinetic momentum
  const transMode = scene.transition ?? 'slideLeft';
  const enterS = solveSpring(f, fps, 'settle');
  const exitFrames = 9;
  const exitStart = Math.max(0, durationInFrames - exitFrames);
  const exitU = f >= exitStart ? easeInOutCubic((f - exitStart) / exitFrames) : 0;

  let sceneTx = 0;
  let sceneTy = 0;
  let sceneScale = 1;
  let sceneOpacity = 1;
  const boundaryIn = transitionFrame(scene.transitionIn ?? transMode, clamp(f / Math.max(1,fps*.32)));
  const boundaryOut = transitionFrame(scene.transitionOut ?? transMode, 1-exitU);
  const boundary = exitU > 0 ? boundaryOut : boundaryIn;
  if (boundaryIn || boundaryOut) {
    sceneOpacity = boundary?.opacity ?? 1;
  } else if (transMode === 'wipe') {
    sceneTx = (1 - enterS) * 210 - exitU * 140;
    sceneOpacity = clamp(f / 4) * (1 - exitU * 0.88);
  } else if (transMode === 'zoomThrough') {
    sceneScale = (0.86 + 0.14 * enterS) * (1 + 0.11 * exitU);
    sceneOpacity = clamp(f / 4) * (1 - exitU);
  } else if (transMode === 'matchCut') {
    // Minimal opacity drop so carried/matching elements feel like one continuous camera shot
    sceneTx = (1 - enterS) * 32 - exitU * 32;
    sceneScale = (0.985 + 0.015 * enterS) * (1 + 0.018 * exitU);
    sceneOpacity = clamp(f / 2) * (1 - exitU * 0.35);
  } else {
    // slideLeft / carry default with energetic directional momentum
    sceneTx = (1 - enterS) * 140 - exitU * 110;
    sceneScale = 0.965 + 0.035 * enterS - 0.03 * exitU;
    sceneOpacity = clamp(f / 3) * (1 - exitU * 0.85);
  }

  const amb = ambient(f / fps, index * 1.7);
  sceneScale *= amb.drift;
  const driftX = (scene.camera === 'static' ? 0 : amb.driftX);
  const driftY = (scene.camera === 'static' ? 0 : amb.driftY);

  // Determine currently active action for focus & camera framing
  const startedIndices = scene.actions
    .map((a, i) => ({ i, start: Math.max(0, Math.round((a.start ?? 0) * fps)) }))
    .filter((item) => f >= item.start);
  const activeIdx = startedIndices.length ? startedIndices[startedIndices.length - 1].i : 0;
  const activeAction = scene.actions[activeIdx];
  const activeBounds = activeAction
    ? computeActionBounds(scene, activeAction, activeIdx, width, height, vertical)
    : { x: width / 2, y: height / 2, w: 0, h: 0 };

  const continuesIn = scene.transitionIn === 'none';
  const cam0 = computeCamera({
    camera: scene.camera ?? 'followActive',
    frame: f,
    fps,
    durationInFrames,
    width,
    height,
    focusX: activeBounds.x + activeBounds.w / 2,
    focusY: activeBounds.y + activeBounds.h / 2,
  });

  // A continuation inherits the previous scene's final camera and eases into its own, so there is no jump.
  let cam = cam0;
  if (continuesIn && prevScene) {
    const prevFrames = Math.max(2, Math.round(prevScene.seconds * fps));
    const end = computeCamera({ camera: prevScene.camera ?? 'followActive', frame: prevFrames - 1, fps, durationInFrames: prevFrames, width, height });
    const k = easeInOutCubic(clamp(f / Math.max(1, fps * 0.5)));
    cam = { ...cam0, zoom: end.zoom + (cam0.zoom - end.zoom) * k, panX: end.panX + (cam0.panX - end.panX) * k, panY: end.panY + (cam0.panY - end.panY) * k };
    const mix = (a, b, d) => (a ?? d) + ((b ?? d) - (a ?? d)) * k;
    cam = { ...cam, roll: mix(end.roll, cam0.roll, 0), blur: cam0.blur ?? 0, bgZoom: mix(end.bgZoom, cam0.bgZoom, 1), bgBlur: mix(end.bgBlur, cam0.bgBlur, 0) };
  }

  // Heading settle entrance (no slow dim fade)
  const headT = entranceTransform({ preset: 'settle', frame: f, startFrame: 0, fps });

  // Impact check across actions for global subtle camera shake
  let camShakeX = 0;
  let camShakeY = 0;
  for (let i = 0; i < scene.actions.length; i++) {
    const a = scene.actions[i];
    const start = Math.max(0, Math.round((a.start ?? 0) * fps));
    const hasImpact = Boolean(a.impact || a.pop || a.color === 'rose') && !a.noShake;
    if (hasImpact) {
      const impactKind = a.impact === 'mistake' || a.color === 'rose' ? 'mistake' : 'reveal';
      const imp = computeImpact(f, start, fps, impactKind);
      camShakeX += imp.shakeX * 0.55;
      camShakeY += imp.shakeY * 0.55;
    }
  }

  // Round 7 (D3): compute active focus moment (darkGlow, spotlightCone, vignetteClose, blurDesat, etc.)
  const focus = computeFocusState({ scene, frame: f, fps, activeBounds, width, height });
  // Parallax offsets: far contour arcs (0.14x), mid dot grid (0.38x), foreground hero (1.0x)
  const camBgStyle = (cam.bgBlur ?? 0) > 0.05 ? { filter: `blur(${cam.bgBlur.toFixed(2)}px)` } : undefined;
  const camStageStyle = (cam.blur ?? 0) > 0.05 ? { filter: `blur(${cam.blur.toFixed(2)}px)` } : undefined;
  const parFarX = (cam.panX + driftX + sceneTx * 0.35) * 0.14;
  const parFarY = (cam.panY + driftY) * 0.14;
  const parMidX = (cam.panX + driftX + sceneTx * 0.25) * 0.38;
  const parMidY = (cam.panY + driftY) * 0.38;

  return (
    <AbsoluteFill style={{ background: theme.navy, color: theme.ink, fontFamily: FONTS.sans, overflow: 'hidden' }}>
      <FontFaces />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <pattern
            id="board-grid"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${parMidX.toFixed(1)} ${parMidY.toFixed(1)})`}
          >
            <circle cx="13" cy="13" r="1.5" fill={theme.dot} />
          </pattern>
          <radialGradient id="board-glow" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor={theme.glow} stopOpacity="1" />
            <stop offset="100%" stopColor={theme.navyDeep} stopOpacity="1" />
          </radialGradient>
        </defs>

        <DynamicBackground
          bgSpec={scene.background ?? (theme.isLight ? 'paleDrift' : 'darkStage')}
          width={width}
          height={height}
          frame={f}
          fps={fps}
          cam={cam}
          focus={focus}
          sceneIndex={index}
        />
        {/* Far parallax editorial contour arcs (kept subtle for depth) */}
        {!scene.background?.hideArcs && (
          <g pointerEvents="none" data-role="accent" style={camBgStyle} transform={`translate(${parFarX.toFixed(1)} ${parFarY.toFixed(1)}) translate(${width / 2} ${height / 2}) scale(${(cam.bgZoom ?? 1).toFixed(4)}) translate(${-width / 2} ${-height / 2})`} opacity={theme.isLight ? 0.28 : 0.16}>
            <circle cx={width * 0.88} cy={height * 0.18} r={Math.min(width, height) * 0.36} fill="none" stroke={theme.line} strokeWidth={2.5} />
            <circle cx={width * 0.10} cy={height * 0.86} r={Math.min(width, height) * 0.30} fill="none" stroke={theme.line} strokeWidth={2.5} strokeDasharray="10 14" />
          </g>
        )}
        <FocusMomentOverlay focus={focus} width={width} height={height} />

        {/* Scene transition container; keep heading immune to camera zoom/pan so pushIn never clips top margin */}
        <g opacity={sceneOpacity} style={boundary?.clipPath ? {clipPath:boundary.clipPath,transformBox:'view-box'} : undefined}>
          <g transform={`translate(${width / 2 + sceneTx + camShakeX * 0.35} ${height / 2 + sceneTy + camShakeY * 0.35}) scale(${sceneScale}) translate(${-width / 2} ${-height / 2})`}>
            {scene.bigHeading && (
              <g opacity={headT.opacity} transform={`translate(0 ${headT.ty})`}>
                <text x={width / 2} y={vertical ? 255 : 210} textAnchor="middle" fill={theme.ink} fontFamily={FONTS.display} fontWeight="700"
                  fontSize={Math.min(vertical ? 70 : 84, w / (Math.max(11, heading.length) * 0.5))}>{heading}</text>
              </g>
            )}
          </g>

          {/* Camera zoom & pan stage for lesson actions */}
          <g
            style={camStageStyle}
            transform={`rotate(${(cam.roll ?? 0).toFixed(3)} ${width / 2} ${height / 2}) translate(${width / 2 + sceneTx + driftX + cam.panX + camShakeX} ${(vertical ? 300 : 230) + sceneTy + driftY + cam.panY + camShakeY}) scale(${sceneScale * cam.zoom}) translate(${-width / 2} ${-(vertical ? 300 : 230)})`}
          >

          {scene.actions.map((a, i) => {
            const isCarriedIn = Boolean(a.carryId && carryInIds.has(a.carryId));
            // continuation: the element simply stays on screen; only what it newly adds animates
            const stays = isCarriedIn && continuesIn;
            const start = isCarriedIn && !stays ? 0 : Math.max(0, Math.round((a.start ?? 0) * fps));
            const seconds = a.seconds ?? Math.min(1.6, Math.max(0.35, scene.seconds - (a.start ?? 0) - 0.15));
            const p = isCarriedIn && !stays ? 1 : clamp((f - start + 1) / (seconds * fps));
            if (!isCarriedIn && f < start) return null;

            const isCarryInHidden = isCarriedIn && !stays && f < 10;
            const isCarryOutHidden = a.carryId && carryOutIds.has(a.carryId) && !continuesOut && f >= durationInFrames - 10;
            if (isCarryInHidden || isCarryOutHidden) return null;

            const bounds = computeActionBounds(scene, a, i, width, height, vertical);
            // Cross-fade out when a later peer action replaces this exact visual slot so cards/equations never stack illegibly.
            let slotOut = 1;
            const myGroup = slotGroupFor(a.kind);
            if (myGroup) {
              let earliestSwap = Infinity;
              for (let j = i + 1; j < scene.actions.length; j++) {
                const nextA = scene.actions[j];
                if (slotGroupFor(nextA.kind) !== myGroup) continue;
                const nextStart = Math.max(0, Math.round((nextA.start ?? 0) * fps));
                if (nextStart <= start) continue;
                const nextBounds = computeActionBounds(scene, nextA, j, width, height, vertical);
                if (shouldSwapSlot(a.kind, nextA.kind, bounds, nextBounds) && nextStart < earliestSwap) {
                  earliestSwap = nextStart;
                }
              }
              if (earliestSwap < Infinity && f >= earliestSwap) {
                if (f >= earliestSwap + 10) return null;
                slotOut = f < earliestSwap + 2 ? 1 : 1 - clamp((f - earliestSwap - 2) / 8);
              }
            }
            const isWorking = a.steady ?? (['math', 'equation'].includes(a.kind) && !a.pop && !a.preset && !a.impact);
            const preset = a.preset ?? (a.pop ? 'pop' : isWorking || entranceKindFor(a) === 'editorial' ? 'settle' : 'pop');

            const ent = isCarriedIn
              ? { visible: true, opacity: 1, tx: 0, ty: 0, scaleX: 1, scaleY: 1, rotate: 0 }
              : entranceTransform({
                  preset,
                  entrance: a.entrance,
                  frame: f,
                  startFrame: start,
                  fps,
                  steady: Boolean(a.steady || (isWorking && Object.hasOwn(ENTRANCES,a.entrance))),
                });
            const ext = exitTransform({
              exit: a.exit ?? 'shrinkPop',
              frame: f,
              exitStartFrame: durationInFrames - (Object.hasOwn(EXITS,a.exit) ? Math.ceil(EXITS[a.exit][6]*fps) : 10),
              fps, steady: Boolean(isWorking),
              durationFrames: 9,
              carry: Boolean(a.carryId && carryOutIds.has(a.carryId)),
            });

            // Focus & dimming: one active thing at a time
            const isActive = i === activeIdx;
            const isDimmed =
              scene.focusMode !== 'all' &&
              !isActive &&
              !a.keepBright &&
              i < activeIdx;
            const fmDim = focus && !isActive && !a.keepBright && a.kind !== 'write' && a.kind !== 'kinetic' ? Math.max(0.45, 1 - focus.dimNeighbors) : 1;
            const focusOpacity = (isDimmed ? 0.42 : 1) * fmDim;
            const fmScale = focus && isActive && !isWorking ? focus.heroScale : 1;
            const focusScale = (isActive && !isWorking && scene.actions.length > 1 ? 1.02 : isDimmed ? 0.98 : 1) * fmScale;
            const heroGlowFilter = focus && isActive && focus.heroGlow > 0.08
              ? `drop-shadow(0 0 ${Math.round(14 + 20 * focus.heroGlow)}px ${focus.glowColor})`
              : undefined;

            // Impact moment (only on reveal / mistake)
            const hasImpact = Boolean(a.impact || a.pop || a.color === 'rose') && !a.noShake;
            const impactKind = a.impact === 'mistake' || a.color === 'rose' ? 'mistake' : 'reveal';
            const impact = hasImpact ? computeImpact(f, start, fps, impactKind) : { active: false, shakeX: 0, shakeY: 0, flash: 0, particles: [] };
            const impactColor = impactKind === 'mistake' ? theme.rose : theme.teal;

            const cx = bounds.w / 2;
            const cy = bounds.h / 2;
            // Parking: a solved step shrinks toward the top-left of the working area and dims to 30 %
            const pk = a.parkAt != null && f / fps >= a.parkAt ? park(f / fps - a.parkAt) : null;
            const parkU = pk ? (1 - pk.scale) / 0.72 : 0;
            const parkDx = pk ? (pad + 40 - bounds.x - cx) * parkU : 0;
            const parkDy = pk ? ((vertical ? 280 : 216) - bounds.y - cy) * parkU : 0;
            const totalOpacity = ent.opacity * ext.opacity * focusOpacity * slotOut * (pk ? pk.opacity : 1);
            const accent = !isWorking && a.accent ? moveTransform(a.accent, f-start, fps, 'accent') : null;
            const sx = (accent?.scaleX ?? 1) * ent.scaleX * ext.scaleX * focusScale * (pk ? pk.scale : 1);
            const sy = (accent?.scaleY ?? 1) * ent.scaleY * ext.scaleY * focusScale * (pk ? pk.scale : 1);
            // Subtle secondary float on active non-working kinetic/story objects so settled holds still breathe
            const secFloat = !isWorking && isActive && ['kinetic', 'story', 'swap'].includes(a.kind)
              ? Math.sin(f / fps * 2.2 + i) * 2.6 * clamp((f - start - 10) / 15)
              : 0;

            return (
              <g
                key={i}
                opacity={totalOpacity}
                style={heroGlowFilter ? { filter: heroGlowFilter } : undefined}
                transform={`translate(${bounds.x + (accent?.tx ?? 0) + ent.tx + ext.tx + impact.shakeX + parkDx} ${bounds.y + (accent?.ty ?? 0) + ent.ty + ext.ty + impact.shakeY + parkDy + secFloat}) translate(${cx} ${cy}) rotate(${ent.rotate + ext.rotate + (accent?.rotate ?? 0)}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}
              >

                <RenderActionContent
                  a={a}
                  p={p}
                  bounds={bounds}
                  index={index}
                  i={i}
                  fps={fps}
                  frame={f}
                  scene={scene}
                />

                {/* Impact flash + particles */}
                {impact.active && (
                  <g transform={`translate(${cx} ${cy})`} pointerEvents="none">
                    <circle
                      r={48 + (1 - impact.flash) * 90}
                      fill="none"
                      stroke={impactColor}
                      strokeWidth={4.5}
                      data-role="accent"
                      opacity={impact.flash}
                    />
                    {impact.particles.map((pt, pk) => (
                      <circle key={pk} cx={pt.x} cy={pt.y} r={pt.r} fill={impactColor} opacity={pt.opacity} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
          {/* Ambient layer: focus pulses planned by scripts/motion-plan.mjs so the picture never sits still */}
          {(scene.pulses ?? []).map((pt, k) => {
            const tNow = f / fps;
            const u = (tNow - pt) / 0.6;
            if (u < 0 || u > 1 || !activeAction || ['underline', 'circle', 'highlight', 'arrow', 'pointer', 'scene3d'].includes(activeAction.kind)) return null;
            const keyTweenActive = (scene.actions ?? []).some((act) => {
              const ks = act.keyTimes ?? (Array.isArray(act.keys) ? act.keys.filter((kk) => kk && kk.t != null) : []);
              return ks.some((kk) => tNow >= kk.t - 0.05 && tNow <= kk.t + (kk.dur ?? 0.55) + 0.05);
            });
            if (keyTweenActive) return null;
            const e = EASE_EDITORIAL(u);
            const bx = activeBounds.x, by = activeBounds.y, bw = activeBounds.w, bh = activeBounds.h;
            const showBox = false;
            return (
              <g key={`pulse-${k}`} pointerEvents="none" opacity={1 - u}>
                {showBox && <rect x={bx - 14 - 10 * e} y={by - 10 - 8 * e} width={bw + 28 + 20 * e} height={bh + 20 + 16 * e} rx={22} fill="none" stroke={theme.gold} strokeWidth={3} />}
                <line x1={bx} y1={by + bh + 10} x2={bx + bw * e} y2={by + bh + 10} stroke={theme.gold} strokeWidth={3.5} strokeLinecap="round" />
              </g>
            );
          })}
          </g>
        </g>

        {/* Persistent chrome: chapter tag (top-left) + progress rule. Heading lives here, never as a big centred title. */}
        <text x={pad} y={vertical ? 120 : 84} fill={theme.muted} fontFamily={FONTS.sans} fontSize={FLOORS.minText + 4} fontWeight="600" letterSpacing="5">
          {`N\u00B0 ${String(index + 1).padStart(2, '0')}  \u00B7  `}
          <tspan fill={theme.ink}>{heading.toUpperCase()}</tspan>
        </text>
        <line x1={pad} y1={vertical ? 156 : 110} x2={width - pad} y2={vertical ? 156 : 110} stroke={theme.line} strokeWidth="3.5" strokeLinecap="round" />
        <line x1={pad} y1={vertical ? 156 : 110} x2={pad + (w * (index + 1)) / total} y2={vertical ? 156 : 110} stroke={theme.gold} strokeWidth="4.5" strokeLinecap="round" />
      </svg>

    </AbsoluteFill>
  );
}
