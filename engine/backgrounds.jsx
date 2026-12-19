import React from 'react';
import { clamp, easeInOutCubic, easeOutCubic } from './motion.mjs';
import { theme } from './theme.mjs';

export const BACKGROUND_TYPES = Object.freeze([
  'paleDrift',
  'reactiveDots',
  'reactiveGrid',
  'parallaxPlanes',
  'lightLeaks',
  'grainField',
  'geometricField',
  'depthFog',
  'colorFlood',
  'scanStrip',
  'darkStage',
  'splitContrast',
  'env3d',
]);

export const FOCUS_MOMENT_TYPES = Object.freeze([
  'darkGlow',
  'spotlightCone',
  'vignetteClose',
  'blurDesat',
  'colorWash',
  'lightSweep',
  'pulseRing',
  'depthPush',
  'dimHold',
]);

// Deterministic pseudo-random helper for repeatable Remotion frames
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Computes active focus-moment visual parameters for frame `f`.
 * Supports an array of `scene.focusMoments` or single `scene.focusMoment`.
 * Returns null if no focus moment is active.
 */
export function computeFocusState({ scene, frame, fps, activeBounds, width, height }) {
  const list = Array.isArray(scene?.focusMoments)
    ? scene.focusMoments
    : scene?.focusMoment
      ? [scene.focusMoment]
      : [];
  if (!list.length) return null;

  const t = frame / fps;
  let winner = null;
  for (const fm of list) {
    const start = fm.start ?? 0.5;
    const inDur = fm.inDur ?? 0.4;
    const hold = fm.hold ?? 1.8;
    const outDur = fm.outDur ?? 0.5;
    const end = start + inDur + hold + outDur;
    if (t < start || t > end) continue;
    let u = 1;
    if (t < start + inDur) u = easeOutCubic((t - start) / Math.max(0.05, inDur));
    else if (t > start + inDur + hold) u = 1 - easeInOutCubic((t - start - inDur - hold) / Math.max(0.05, outDur));
    const intensity = clamp(fm.intensity ?? 0.88, 0.1, 1);
    const k = u * intensity;
    if (!winner || k > winner.k) {
      const tb = fm.target && typeof fm.target === 'object'
        ? {
            x: (fm.target.x ?? 0.5) * width,
            y: (fm.target.y ?? 0.48) * height,
            w: (fm.target.w ?? 0.38) * width,
            h: (fm.target.h ?? 0.24) * height,
          }
        : activeBounds
          ? {
              x: activeBounds.x + activeBounds.w / 2,
              y: activeBounds.y + activeBounds.h / 2,
              w: Math.max(180, activeBounds.w),
              h: Math.max(110, activeBounds.h),
            }
          : { x: width / 2, y: height * 0.48, w: width * 0.42, h: height * 0.26 };
      winner = {
        type: FOCUS_MOMENT_TYPES.includes(fm.type) ? fm.type : 'darkGlow',
        k,
        u,
        progress: clamp((t - start) / Math.max(0.1, end - start)),
        glowColor: fm.glowColor ?? theme.gold ?? '#FF7038',
        intensity,
        target: tb,
        dimNeighbors: fm.type === 'darkGlow' || fm.type === 'dimHold' || fm.type === 'depthPush' ? k * 0.85 : k * 0.45,
        bgDim: fm.type === 'darkGlow' ? k * 0.92 : fm.type === 'dimHold' ? k * 0.78 : fm.type === 'spotlightCone' ? k * 0.76 : fm.type === 'vignetteClose' ? k * 0.65 : k * 0.2,
        bgBlur: fm.type === 'blurDesat' ? k * 8 : fm.type === 'depthPush' ? k * 4 : 0,
        bgDesat: fm.type === 'blurDesat' ? k : 0,
        heroScale: fm.type === 'depthPush' ? 1 + k * 0.14 : fm.type === 'darkGlow' ? 1 + k * 0.04 : 1,
        heroGlow: fm.type === 'darkGlow' || fm.type === 'colorWash' || fm.type === 'pulseRing' ? k : 0,
        invertText: fm.type === 'darkGlow' && k > 0.45,
        id: fm.id ?? `${fm.type}-${Math.round(start * 10)}`,
      };
    }
  }
  return winner;
}

/**
 * Dynamic animated background layer — reacts to time, camera, and focus state.
 * Renders full-bleed across (0..width, 0..height) behind all scene actions.
 */
export function DynamicBackground({
  bgSpec,
  width,
  height,
  frame,
  fps,
  cam = {},
  focus = null,
  sceneIndex = 0,
}) {
  const t = frame / fps;
  const spec = typeof bgSpec === 'string' ? { type: bgSpec } : (bgSpec ?? {});
  const type = BACKGROUND_TYPES.includes(spec.type) ? spec.type : (theme.isLight ? 'paleDrift' : 'darkStage');
  const accent = spec.accent ?? theme.gold ?? '#FF7038';
  const accent2 = spec.accent2 ?? theme.teal ?? '#427BFF';
  const baseColor = spec.color ?? (type === 'darkStage' ? '#111114' : theme.navy);
  const darkBase = type === 'darkStage';
  const lineCol = darkBase ? '#2A2D38' : theme.line;
  const dotCol = darkBase ? '#323644' : theme.dot;
  const parX = (cam.panX ?? 0) * 0.35;
  const parY = (cam.panY ?? 0) * 0.35;
  const bgZoom = cam.bgZoom ?? 1;
  const blurPx = (cam.bgBlur ?? 0) + (focus?.bgBlur ?? 0);
  const desat = focus?.bgDesat ?? 0;
  const filterParts = [];
  if (blurPx > 0.08) filterParts.push(`blur(${blurPx.toFixed(2)}px)`);
  if (desat > 0.02) filterParts.push(`saturate(${(1 - desat * 0.85).toFixed(2)})`);
  const bgFilter = filterParts.length ? { filter: filterParts.join(' ') } : undefined;
  const uid = `dbg-${sceneIndex}-${type}`;
  const cx = width / 2;
  const cy = height / 2;

  return (
    <g style={bgFilter} pointerEvents="none" data-role="accent">
      <defs>
        <radialGradient id={`${uid}-glow`} cx={`${50 + Math.sin(t * 0.25 + sceneIndex) * 14}%`} cy={`${44 + Math.cos(t * 0.21 + sceneIndex) * 12}%`} r="68%">
          <stop offset="0%" stopColor={darkBase ? '#20222C' : '#FFFFFF'} stopOpacity={darkBase ? 0.9 : 0.95} />
          <stop offset="100%" stopColor={baseColor} stopOpacity="1" />
        </radialGradient>
        <radialGradient id={`${uid}-blob1`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity={darkBase ? 0.24 : 0.12} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-blob2`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent2} stopOpacity={darkBase ? 0.22 : 0.11} />
          <stop offset="100%" stopColor={accent2} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-flood`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} stopOpacity={spec.opacity ?? 0.24} />
          <stop offset="55%" stopColor={accent2} stopOpacity={(spec.opacity ?? 0.24) * 0.7} />
          <stop offset="100%" stopColor={baseColor} stopOpacity="0.1" />
        </linearGradient>
        <pattern
          id={`${uid}-dots`}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${(parX + t * 5).toFixed(1)} ${(parY + t * 3).toFixed(1)})`}
        >
          <circle cx="16" cy="16" r="1.7" fill={dotCol} />
        </pattern>
        <pattern
          id={`${uid}-grid`}
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${parX.toFixed(1)} ${parY.toFixed(1)})`}
        >
          <path d="M 64 0 L 0 0 0 64" fill="none" stroke={lineCol} data-role="accent" strokeWidth="1.2" opacity="0.65" />
        </pattern>
        <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed={(sceneIndex * 17 + Math.floor(frame / 2)) % 97} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      {/* Base fill */}
      <rect x={0} y={0} width={width} height={height} fill={baseColor} />
      <rect x={0} y={0} width={width} height={height} fill={`url(#${uid}-glow)`} opacity={0.9} />

      <g transform={`translate(${cx} ${cy}) scale(${bgZoom.toFixed(4)}) translate(${-cx} ${-cy})`}>
        {type === 'paleDrift' && (
          <>
            <circle cx={width * (0.22 + 0.08 * Math.sin(t * 0.35 + sceneIndex))} cy={height * (0.3 + 0.07 * Math.cos(t * 0.28))} r={Math.min(width, height) * 0.42} fill={`url(#${uid}-blob1)`} />
            <circle cx={width * (0.78 + 0.07 * Math.cos(t * 0.31 + sceneIndex))} cy={height * (0.68 + 0.08 * Math.sin(t * 0.24))} r={Math.min(width, height) * 0.48} fill={`url(#${uid}-blob2)`} />
            <rect x={-width * 0.2} y={-height * 0.2} width={width * 1.4} height={height * 1.4} fill={`url(#${uid}-dots)`} opacity={0.55} />
          </>
        )}

        {type === 'reactiveDots' && (
          <>
            {Array.from({ length: 14 * 9 }).map((_, idx) => {
              const col = idx % 14;
              const row = Math.floor(idx / 14);
              const px = ((col + 0.5) / 14) * width + parX * 0.4;
              const py = ((row + 0.5) / 9) * height + parY * 0.4;
              const fx = focus?.target?.x ?? width * (0.5 + 0.22 * Math.sin(t * 0.7));
              const fy = focus?.target?.y ?? height * (0.48 + 0.14 * Math.cos(t * 0.5));
              const d = Math.hypot(px - fx, py - fy);
              const prox = clamp(1 - d / (Math.min(width, height) * 0.48));
              const r = 2.1 + prox * 5.2 + Math.sin(t * 2.2 + col * 0.6 + row * 0.4) * 0.8;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r={Math.max(1.2, r)}
                  fill={prox > 0.35 ? accent : dotCol}
                  opacity={0.28 + prox * 0.55}
                />
              );
            })}
          </>
        )}

        {type === 'reactiveGrid' && (
          <>
            <rect x={-width * 0.2} y={-height * 0.2} width={width * 1.4} height={height * 1.4} fill={`url(#${uid}-grid)`} />
            <line
              x1={0}
              y1={((t * 140) % (height + 160)) - 80}
              x2={width}
              y2={((t * 140) % (height + 160)) - 80}
              stroke={accent}
              data-role="accent" strokeWidth="2.5"
              opacity="0.32"
            />
            <line
              x1={((t * 180 + sceneIndex * 110) % (width + 160)) - 80}
              y1={0}
              x2={((t * 180 + sceneIndex * 110) % (width + 160)) - 80}
              y2={height}
              stroke={accent2}
              data-role="accent" strokeWidth="2"
              opacity="0.24"
            />
          </>
        )}

        {type === 'parallaxPlanes' && (
          <>
            {[0.25, 0.55, 0.9].map((depth, i) => {
              const ox = Math.sin(t * (0.28 + i * 0.14) + sceneIndex) * 42 * depth + parX * depth;
              const oy = Math.cos(t * (0.22 + i * 0.11)) * 22 * depth + parY * depth;
              return (
                <g key={i} transform={`translate(${ox.toFixed(1)} ${oy.toFixed(1)}) rotate(${(i - 1) * 6 + Math.sin(t * 0.18 + i) * 3} ${cx} ${cy})`} opacity={0.14 + i * 0.08}>
                  <rect x={width * (0.1 + i * 0.14)} y={height * (0.12 + i * 0.08)} width={width * 0.52} height={height * 0.44} rx={28} fill={i === 1 ? accent : i === 2 ? accent2 : lineCol} opacity={i === 0 ? 0.5 : 0.35} />
                  <rect x={width * (0.1 + i * 0.14)} y={height * (0.12 + i * 0.08)} width={width * 0.52} height={height * 0.44} rx={28} fill="none" stroke={i === 2 ? accent2 : lineCol} data-role="accent" strokeWidth={2} />
                </g>
              );
            })}
          </>
        )}

        {type === 'lightLeaks' && (
          <>
            <ellipse
              cx={width * (0.18 + 0.64 * (0.5 + 0.5 * Math.sin(t * 0.4 + sceneIndex)))}
              cy={height * 0.14}
              rx={width * 0.46}
              ry={height * 0.34}
              fill={`url(#${uid}-blob1)`}
              opacity={0.95}
            />
            <ellipse
              cx={width * (0.82 - 0.64 * (0.5 + 0.5 * Math.cos(t * 0.33 + sceneIndex)))}
              cy={height * 0.88}
              rx={width * 0.5}
              ry={height * 0.36}
              fill={`url(#${uid}-blob2)`}
              opacity={0.9}
            />
            <rect x={-width * 0.1} y={-height * 0.1} width={width * 1.2} height={height * 1.2} fill={`url(#${uid}-dots)`} opacity={0.35} />
          </>
        )}

        {type === 'geometricField' && (
          <>
            {Array.from({ length: 16 }).map((_, i) => {
              const bx = hash(i * 3 + sceneIndex) * width;
              const by = hash(i * 7 + sceneIndex + 5) * height;
              const drift = Math.sin(t * (0.4 + hash(i) * 0.5) + i) * 28;
              const rot = (t * (8 + hash(i + 2) * 14) * (i % 2 ? 1 : -1)) + i * 25;
              const sz = 28 + hash(i + 9) * 58;
              const col = i % 3 === 0 ? accent : i % 3 === 1 ? accent2 : lineCol;
              return (
                <g key={i} transform={`translate(${(bx + drift + parX * 0.3).toFixed(1)} ${(by + drift * 0.5 + parY * 0.3).toFixed(1)}) rotate(${rot.toFixed(1)})`} opacity={darkBase ? 0.18 : 0.16}>
                  {i % 3 === 0 ? (
                    <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} rx={sz * 0.24} fill="none" stroke={col} data-role="accent" strokeWidth={2.5} />
                  ) : i % 3 === 1 ? (
                    <circle r={sz * 0.45} fill={col} />
                  ) : (
                    <path d={`M ${-sz / 2} 0 H ${sz / 2} M 0 ${-sz / 2} V ${sz / 2}`} stroke={col} data-role="accent" strokeWidth={2.5} strokeLinecap="round" />
                  )}
                </g>
              );
            })}
          </>
        )}

        {type === 'depthFog' && (
          <>
            {[0.25, 0.5, 0.72, 0.9].map((yf, i) => (
              <ellipse
                key={i}
                cx={width * (0.5 + 0.3 * Math.sin(t * (0.22 + i * 0.08) + i * 1.4))}
                cy={height * yf}
                rx={width * (0.62 + i * 0.08)}
                ry={height * 0.18}
                fill={i % 2 === 0 ? accent : accent2}
                opacity={darkBase ? 0.09 + i * 0.02 : 0.06 + i * 0.015}
              />
            ))}
          </>
        )}

        {type === 'colorFlood' && (
          <>
            <rect
              x={0}
              y={0}
              width={width}
              height={height}
              fill={`url(#${uid}-flood)`}
              opacity={0.7 + 0.3 * Math.sin(t * 0.7)}
            />
            <rect
              x={0}
              y={0}
              width={width * easeOutCubic(clamp(t / 0.85))}
              height={height}
              fill={accent}
              opacity={spec.washAlpha ?? 0.08}
            />
          </>
        )}

        {type === 'scanStrip' && (
          <>
            {/* DNYX Recipe 39: fast horizontal card strip behind crisp fixed hero */}
            {[0.22, 0.52, 0.80].map((yf, row) => {
              const dir = row % 2 === 0 ? 1 : -1;
              const speed = 120 + row * 40;
              return Array.from({ length: 8 }).map((__, col) => {
                const spacing = width * 0.24;
                const rawX = (col * spacing + dir * t * speed) % (spacing * 8);
                const x = rawX < -spacing ? rawX + spacing * 8 : rawX - spacing;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={x}
                    y={height * yf - 56}
                    width={spacing * 0.82}
                    height={112}
                    rx={18}
                    fill={darkBase ? '#1F212A' : '#E7E9EF'}
                    stroke={col % 3 === 0 ? accent : lineCol}
                    data-role="accent" strokeWidth={1.8}
                    opacity={darkBase ? 0.42 : 0.48}
                  />
                );
              });
            })}
          </>
        )}

        {type === 'darkStage' && (
          <>
            <circle cx={width * (0.5 + 0.1 * Math.sin(t * 0.3))} cy={height * 0.45} r={Math.min(width, height) * 0.52} fill={`url(#${uid}-blob1)`} opacity={0.85} />
            <circle cx={width * (0.35 + 0.12 * Math.cos(t * 0.22))} cy={height * 0.65} r={Math.min(width, height) * 0.44} fill={`url(#${uid}-blob2)`} opacity={0.65} />
            {Array.from({ length: 24 }).map((_, i) => {
              const px = (hash(i * 5 + sceneIndex) * width + t * (10 + hash(i) * 18)) % width;
              const py = (hash(i * 11 + sceneIndex) * height - t * (6 + hash(i + 3) * 14) + height) % height;
              return (
                <circle key={i} cx={px} cy={py} r={1.6 + hash(i + 4) * 2.4} fill="#FAFAFA" opacity={0.08 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2 + i))} />
              );
            })}
          </>
        )}

        {type === 'splitContrast' && (
          <>
            {/* DNYX Recipe 13: animated vertical divider splitting pale & dark panes */}
            {(() => {
              const splitU = easeOutCubic(clamp(t / 0.65));
              const splitFrac = (spec.split ?? 0.5) * (0.35 + 0.65 * splitU);
              const sx = width * splitFrac;
              return (
                <>
                  <rect x={0} y={0} width={sx} height={height} fill="#F4F5F7" />
                  <rect x={sx} y={0} width={width - sx} height={height} fill="#111114" />
                  <rect x={sx} y={0} width={width - sx} height={height} fill={`url(#${uid}-dots)`} opacity={0.28} />
                  <line x1={sx} y1={0} x2={sx} y2={height} stroke={accent} data-role="accent" strokeWidth={3} opacity={0.85} />
                </>
              );
            })()}
          </>
        )}

        {type === 'env3d' && (
          <>
            {/* Procedural perspective horizon plane & vanishing grid */}
            {(() => {
              const hy = height * 0.44 + parY * 0.25;
              const vx = width * 0.5 + Math.sin(t * 0.35) * 60 + parX * 0.3;
              return (
                <g opacity={darkBase ? 0.38 : 0.32}>
                  {Array.from({ length: 13 }).map((_, i) => {
                    const bx = (i / 12) * width * 1.6 - width * 0.3;
                    return <line key={`v-${i}`} x1={vx} y1={hy} x2={bx} y2={height} stroke={i === 6 ? accent : lineCol} strokeWidth={i === 6 ? 2.4 : 1.5} />;
                  })}
                  {Array.from({ length: 9 }).map((_, i) => {
                    const prog = ((i / 9) + (t * 0.14)) % 1;
                    const y = hy + (height - hy) * (prog * prog);
                    return <line key={`h-${i}`} x1={0} y1={y} x2={width} y2={y} stroke={accent2} data-role="accent" strokeWidth={1.5} opacity={0.25 + prog * 0.55} />;
                  })}
                </g>
              );
            })()}
          </>
        )}
      </g>

      {/* Subtle film grain overlay (grainField or optional grain prop) */}
      {(type === 'grainField' || spec.grain) && (
        <rect x={0} y={0} width={width} height={height} filter={`url(#${uid}-grain)`} opacity={spec.grainOpacity ?? 0.04} />
      )}
    </g>
  );
}

/**
 * Full-scene Focus Moment overlay: dims/vignettes/spotlights the canvas while adding
 * luminous glow, pulse rings, or diagonal light sweep around the highlighted element.
 */
export function FocusMomentOverlay({ focus, width, height }) {
  if (!focus || focus.k <= 0.01) return null;
  const { type, k, progress, glowColor, target, id } = focus;
  const cx = target.x;
  const cy = target.y;
  const rx = Math.max(120, target.w * 0.72);
  const ry = Math.max(90, target.h * 0.78);
  const uid = `fm-${id}`;

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`${uid}-cutout`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="48%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="1" />
        </radialGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={glowColor} stopOpacity={(0.52 * k).toFixed(3)} />
          <stop offset="45%" stopColor={glowColor} stopOpacity={(0.20 * k).toFixed(3)} />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-cone`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={(0.34 * k).toFixed(3)} />
          <stop offset="70%" stopColor={glowColor} stopOpacity={(0.14 * k).toFixed(3)} />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}-mask`}>
          <rect data-role="accent" x={0} y={0} width={width} height={height} fill="#FFFFFF" />
          <ellipse data-role="accent" cx={cx} cy={cy} rx={rx * 1.15} ry={ry * 1.15} fill="#000000" />
        </mask>
        <linearGradient id={`${uid}-sweep`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={(0.55 * k).toFixed(3)} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Background dim / dark-glow blackout around the highlighted hero */}
      {(type === 'darkGlow' || type === 'dimHold' || type === 'spotlightCone' || type === 'vignetteClose') && (
        <rect data-role="accent"
          x={0}
          y={0}
          width={width}
          height={height}
          fill="#111114"
          opacity={focus.bgDim}
          mask={type === 'vignetteClose' ? undefined : `url(#${uid}-mask)`}
        />
      )}

      {type === 'vignetteClose' && (
        <rect data-role="accent"
          x={0}
          y={0}
          width={width}
          height={height}
          fill={`url(#${uid}-cutout)`}
          opacity={k * 0.92}
        />
      )}

      {type === 'spotlightCone' && (
        <polygon
          points={`${cx - 90},0 ${cx + 90},0 ${cx + rx * 1.35},${cy + ry * 1.1} ${cx - rx * 1.35},${cy + ry * 1.1}`}
          fill={`url(#${uid}-cone)`}
        />
      )}

      {/* Luminous glow halo (signature darkGlow + colorWash) */}
      {(type === 'darkGlow' || type === 'colorWash' || type === 'spotlightCone') && (
        <ellipse data-role="accent"
          cx={cx}
          cy={cy}
          rx={rx * (type === 'colorWash' ? 1.55 : 1.28)}
          ry={ry * (type === 'colorWash' ? 1.55 : 1.28)}
          fill={`url(#${uid}-glow)`}
        />
      )}

      {/* Expanding pulse rings synced to the focus moment */}
      {(type === 'pulseRing' || type === 'darkGlow') && (
        <g>
          {[0, 0.35].map((phase, idx) => {
            const p = (progress + phase) % 1;
            return (
              <ellipse data-role="accent"
                key={idx}
                cx={cx}
                cy={cy}
                rx={rx * (0.85 + p * 0.65)}
                ry={ry * (0.85 + p * 0.65)}
                fill="none"
                stroke={glowColor}
                strokeWidth={Math.max(2, 5 * (1 - p))}
                opacity={clamp((1 - p) * k * 0.85)}
              />
            );
          })}
        </g>
      )}

      {/* Diagonal light sweep across target bounds */}
      {type === 'lightSweep' && (
        <g transform={`translate(${cx - rx + progress * rx * 2.2 - 80} ${cy - ry}) rotate(18)`}>
          <rect data-role="accent" x={0} y={0} width={110} height={ry * 2.2} fill={`url(#${uid}-sweep)`} />
        </g>
      )}
    </g>
  );
}
