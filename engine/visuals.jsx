// G6: scene generators. Each one is a pure function of (state, props, size, time) so a lesson can choreograph it word by word
// with `init` + `keys` (engine/keys.mjs). Nothing here is a fixed template: shape, count, labels and colours all come from props.
// Coordinates are in the action's own pixel box (w x h), so strokes stay >= 2.5 px and text >= 26 px at 1080p.
import React from 'react';
import { FONTS, theme } from './theme.mjs';
import { spring, SPRINGS, EASE_EDITORIAL, clamp } from './presets.mjs';

const lerp = (a, b, u) => a + (b - a) * u;
const idle = (t, phase = 0, amp = 2) => Math.sin(t * 1.7 + phase) * amp; // ambient layer: a calm bob, never stops
const popIn = (u) => (u <= 0 ? 0 : spring(u * 0.45, SPRINGS.tactile));
const T = ({ x, y, size = 30, weight = 600, fill, anchor = 'middle', font = FONTS.sans, italic = false, children, opacity = 1, spacing }) => (
  <text x={x} y={y} fontSize={Math.max(26, size)} fontWeight={weight} fill={fill ?? theme.ink} textAnchor={anchor} fontFamily={font}
    fontStyle={italic ? 'italic' : 'normal'} opacity={opacity} letterSpacing={spacing}>{children}</text>
);
const col = (name, fallback) => theme[name] ?? fallback ?? theme.ink;
const SW = 3; // stroke weight, >= 2.5 px floor

// ---------- chips: counters / IOU notes / coins in a grid that can appear, group, flip sign and be taken away ----------
// props: n, cols, sign ('-'|'+'), unit ('$'), groupSize, groupLabel. state: show, brackets, flip, gone, glow
function Chips({ s, a, w, h, t }) {
  const n = a.n ?? 6, cols = a.cols ?? Math.min(n, 6), rows = Math.ceil(n / cols);
  const cw = Math.min(w / cols, 190), ch = Math.min(h / Math.max(rows, 1) * 0.86, cw * 0.72);
  const x0 = (w - cols * cw) / 2, y0 = (h - rows * ch * 1.18) / 2 + 8;
  const gs = a.groupSize ?? cols;
  const unit = a.unit ?? '$';
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const appear = popIn(clamp((s.show ?? n) - i));
        const gone = clamp((s.gone ?? 0) - (n - 1 - i)); // last chips leave first
        const flip = clamp((s.flip ?? 0) - i);
        if (appear <= 0.01 || gone >= 1) return null;
        const c = i % cols, r = Math.floor(i / cols);
        const cx = x0 + c * cw + cw / 2, cy = y0 + r * ch * 1.18 + ch / 2;
        const neg = (a.sign ?? '-') === '-' ? flip < 0.5 : flip >= 0.5;
        const scaleX = Math.abs(Math.cos(flip * Math.PI)) * 0.0 + (flip > 0 && flip < 1 ? Math.max(0.08, Math.abs(Math.cos(flip * Math.PI))) : 1);
        const lift = -gone * 90 + idle(t, i * 0.9, 2.2);
        const stroke = neg ? col('rose') : col('teal');
        const fill = neg ? theme.goldFill : theme.tealFill;
        return (
          <g key={i} transform={`translate(${cx} ${cy + lift}) rotate(${gone * (i % 2 ? 14 : -14)}) scale(${appear * scaleX} ${appear * (1 + 0.06 * Math.sin(flip * Math.PI))})`} opacity={(1 - gone) * clamp(appear * 2)}>
            <rect x={-cw * 0.42} y={-ch / 2} width={cw * 0.84} height={ch} rx={14} fill={fill} stroke={stroke} strokeWidth={SW} />
            <line x1={-cw * 0.3} y1={-ch * 0.18} x2={cw * 0.3} y2={-ch * 0.18} stroke={stroke} strokeWidth={2.5} opacity={0.5} />
            <T x={0} y={ch * 0.24} size={Math.min(40, ch * 0.42)} weight={700} fill={neg ? theme.goldText : theme.teal} font={FONTS.display}>{(neg ? '\u2212' : '+') + unit + '1'}</T>
          </g>
        );
      })}
      {(s.brackets ?? 0) > 0.01 && Array.from({ length: Math.ceil(n / gs) }, (_, g) => {
        const first = g * gs, last = Math.min(n, first + gs) - 1;
        const r0 = Math.floor(first / cols), r1 = Math.floor(last / cols);
        const c0 = first % cols, c1 = last % cols;
        const left = x0 + (r0 === r1 ? c0 : 0) * cw + 4, right = x0 + (r0 === r1 ? c1 + 1 : cols) * cw - 4;
        const top = y0 + r0 * ch * 1.18 - 10, bot = y0 + r1 * ch * 1.18 + ch + 10;
        const u = clamp((s.brackets ?? 0) * 1.2 - g * 0.2);
        return (
          <g key={`g${g}`} opacity={u}>
            <rect x={left} y={top} width={right - left} height={bot - top} rx={18} fill="none" stroke={theme.ink} strokeWidth={SW} strokeDasharray="10 8" />
            {a.groupLabel && <T x={(left + right) / 2} y={top - 8} size={26} fill={theme.muted} spacing={1.5}>{a.groupLabel}</T>}
          </g>
        );
      })}
    </g>
  );
}

// ---------- meter: a vertical balance gauge with a spring marker and a delta arrow ----------
// props: min, max, step, unit, label. state: value, delta (number shown as +6), deltaFrom
function Meter({ s, a, w, h, t }) {
  const min = a.min ?? -8, max = a.max ?? 8, step = a.step ?? 2, unit = a.unit ?? '$';
  const top = 28, bot = h - 28, bx = w * 0.5;
  const y = (v) => lerp(bot, top, (v - min) / (max - min));
  const v = s.value ?? 0, y0 = y(0);
  const neg = v < 0;
  const ticks = []; for (let k = Math.ceil(min / step) * step; k <= max; k += step) ticks.push(k);
  const showDelta = Math.abs(s.delta ?? 0) > 0 && (s.deltaShow ?? 1) > 0.02;
  return (
    <g>
      <rect x={bx - 26} y={top} width={52} height={bot - top} rx={26} fill={theme.surface} stroke={theme.line} strokeWidth={SW} />
      <rect x={bx - 20} y={Math.min(y(v), y0)} width={40} height={Math.abs(y(v) - y0)} rx={12} fill={neg ? col('rose') : col('teal')} opacity={0.85} />
      {ticks.map((k) => (
        <g key={k}>
          <line x1={bx + 34} y1={y(k)} x2={bx + 52} y2={y(k)} stroke={k === 0 ? theme.ink : theme.muted} strokeWidth={k === 0 ? 4 : 2.5} />
          <T x={bx + 62} y={y(k) + 9} size={26} anchor="start" fill={k === 0 ? theme.ink : theme.muted} weight={k === 0 ? 700 : 500}>{(k < 0 ? '\u2212' : k > 0 ? '+' : '') + Math.abs(k)}</T>
        </g>
      ))}
      <g transform={`translate(${bx - 78} ${y(v) + idle(t, 1, 1.5)})`}>
        <circle r={22} fill={neg ? col('rose') : col('teal')} stroke={theme.surface} strokeWidth={4} />
        <path d="M22 0 L50 0" stroke={neg ? col('rose') : col('teal')} strokeWidth={SW} strokeLinecap="round" />
      </g>
      <T x={bx - 112} y={y(v) + 52} size={34} anchor="end" weight={700} fill={neg ? theme.goldText : theme.teal} font={FONTS.display}>{(v < -0.05 ? '\u2212' : v > 0.05 ? '+' : '') + unit + Math.abs(Math.round(v * 10) / 10)}</T>
      {showDelta && (
        <g opacity={clamp((s.deltaShow ?? 1))}>
          <path d={`M${bx + 150} ${y(s.deltaFrom ?? 0)} C ${bx + 220} ${y(s.deltaFrom ?? 0)}, ${bx + 220} ${y(v)}, ${bx + 158} ${y(v)}`} fill="none" stroke={theme.gold} strokeWidth={4} strokeLinecap="round" />
          <path d={`M${bx + 172} ${y(v) + (s.delta > 0 ? 12 : -12)} L${bx + 156} ${y(v)} L${bx + 174} ${y(v) + (s.delta > 0 ? -10 : 10)}`} fill="none" stroke={theme.gold} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <T x={bx + 236} y={(y(v) + y(s.deltaFrom ?? 0)) / 2 + 12} size={40} anchor="start" weight={700} fill={theme.goldText} font={FONTS.display}>{(s.delta > 0 ? '+' : '\u2212') + unit + Math.abs(s.delta)}</T>
        </g>
      )}
      {a.label && <T x={bx} y={h - 2} size={26} fill={theme.muted} spacing={2}>{a.label}</T>}
    </g>
  );
}

// ---------- tiles: a sentence as word tiles that can split, be tested, struck, swapped and marked ----------
// props: words [{t, alt?}], size. state: alt (count of tiles shown in their alt form), hl (index or -1), mark ('ok'|'bad'|''), markAt, dim (0..1 dim others), lift (index lifted)
function Tiles({ s, a, w, h, t }) {
  const words = a.words ?? [];
  const size = a.size ?? 54;
  const pad = 26, gap = 18;
  const width = (wd) => Math.max(120, wd.length * size * 0.56 + pad * 2);
  const altN = s.alt ?? 0;
  const forms = words.map((wd, i) => {
    const u = clamp(altN - i);
    const hasAlt = typeof wd === 'object' && wd.alt;
    const t0 = typeof wd === 'string' ? wd : wd.t, t1 = hasAlt ? wd.alt : t0;
    return { u: hasAlt ? u : 0, a: t0, b: t1, w: lerp(width(t0), width(t1), hasAlt ? EASE_EDITORIAL(u) : 0) };
  });
  const total = forms.reduce((acc, f) => acc + f.w, 0) + gap * (words.length - 1);
  const scale = Math.min(1, w / total);
  let x = (w / scale - total) / 2;
  const cy = h * 0.5;
  return (
    <g transform={`scale(${scale})`}>
      {forms.map((f, i) => {
        const x0 = x; x += f.w + gap;
        const hl = Math.round(s.hl ?? -1) === i;
        const dim = (s.hl ?? -1) >= 0 && !hl ? (s.dim ?? 0.45) : 1;
        const lift = (Math.round(s.lift ?? -1) === i ? -18 : 0) + idle(t, i, 1.4);
        const showAlt = f.u > 0.5;
        const label = showAlt ? f.b : f.a;
        const morph = f.u > 0 && f.u < 1 ? 1 + 0.07 * Math.sin(f.u * Math.PI) : 1;
        const emph = hl ? col(s.hlColor ?? 'gold') : theme.ink;
        const struck = Math.round(s.strike ?? -1) === i;
        return (
          <g key={i} transform={`translate(${x0 + f.w / 2} ${cy + lift}) scale(${morph})`} opacity={dim}>
            <rect x={-f.w / 2 + 4} y={-size * 0.78 + 8} width={f.w} height={size * 1.56} rx={16} fill={theme.line} opacity={0.9} />
            <rect x={-f.w / 2} y={-size * 0.78} width={f.w} height={size * 1.56} rx={16} fill={hl ? theme.goldFill : theme.surface} stroke={emph} strokeWidth={hl ? 4 : SW} />
            <T x={0} y={size * 0.3} size={size} weight={600} font={FONTS.display} fill={hl ? theme.goldText : theme.ink}>{label}</T>
            {struck && <path d={`M${-f.w / 2 + 10} ${size * 0.5} L${f.w / 2 - 10} ${-size * 0.5}`} stroke={col('rose')} strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
      {(s.mark ?? '') !== '' && (() => {
        const ok = s.mark === 'ok';
        const mu = popIn(clamp(((t - (s.markAt ?? 0)) / 0.45)) || 1);
        return (
          <g transform={`translate(${total / 2 + (w / scale - total) / 2} ${cy + size * 1.5}) scale(${mu})`}>
            <circle r={36} fill={ok ? theme.green : col('rose')} />
            <path d={ok ? 'M-16 0 L-4 13 L18 -12' : 'M-14 -14 L14 14 M14 -14 L-14 14'} stroke="#FAF7F2" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })()}
    </g>
  );
}

// ---------- tree: nodes + edges, revealed in order (sentence structure, classification, decision paths) ----------
// props: nodes [{id,label,x,y,parent?,color?}] with x,y in 0..1. state: show (count), hl (id)
function Tree({ s, a, w, h, t }) {
  const nodes = a.nodes ?? [];
  const pos = (n) => [n.x * w, n.y * h];
  const fs = a.size ?? 34;
  return (
    <g>
      {nodes.map((n, i) => {
        if (!n.parent) return null;
        const p = nodes.find((m) => m.id === n.parent); if (!p) return null;
        const u = clamp((s.show ?? nodes.length) - i);
        if (u <= 0) return null;
        const [x1, y1] = pos(p), [x2, y2] = pos(n);
        return <path key={`e${i}`} d={`M${x1} ${y1 + 28} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 28}`} fill="none" stroke={theme.muted} strokeWidth={SW} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - EASE_EDITORIAL(u)} strokeLinecap="round" />;
      })}
      {nodes.map((n, i) => {
        const u = popIn(clamp((s.show ?? nodes.length) - i));
        if (u <= 0.01) return null;
        const [x, y] = pos(n);
        const hl = (s.hl ?? '') === n.id;
        const c = col(n.color ?? (hl ? 'gold' : 'ink'));
        const bw = Math.max(110, n.label.length * fs * 0.58 + 40);
        return (
          <g key={n.id} transform={`translate(${x} ${y + idle(t, i, 1.6)}) scale(${u * (hl ? 1.06 : 1)})`} opacity={clamp(u * 2)}>
            <rect x={-bw / 2} y={-30} width={bw} height={60} rx={30} fill={hl ? theme.goldFill : theme.surface} stroke={c} strokeWidth={hl ? 4 : SW} />
            <T x={0} y={fs * 0.34} size={fs} weight={600} fill={hl ? theme.goldText : c} font={FONTS.display}>{n.label}</T>
          </g>
        );
      })}
    </g>
  );
}

// ---------- timeline: an axis that draws itself; events pop as the pen passes them ----------
// props: events [{at 0..1, label, sub?}], state: progress 0..1, hl index
function Timeline({ s, a, w, h, t }) {
  const ev = a.events ?? [];
  const y = h * 0.52, x0 = 40, x1 = w - 40, p = clamp(s.progress ?? 1);
  return (
    <g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={theme.line} strokeWidth={6} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={lerp(x0, x1, EASE_EDITORIAL(p))} y2={y} stroke={theme.ink} strokeWidth={5} strokeLinecap="round" />
      <circle cx={lerp(x0, x1, EASE_EDITORIAL(p))} cy={y} r={9} fill={theme.gold} />
      {ev.map((e, i) => {
        const u = popIn(clamp((EASE_EDITORIAL(p) - e.at) * 8 + 0.2 * (p >= 1 ? 5 : 0)));
        if (u <= 0.01) return null;
        const x = lerp(x0, x1, e.at), up = i % 2 === 0;
        const hl = Math.round(s.hl ?? -1) === i;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${u})`}>
            <line x1={0} y1={0} x2={0} y2={up ? -64 : 64} stroke={hl ? theme.gold : theme.ink} strokeWidth={SW} />
            <circle r={hl ? 16 : 12} fill={hl ? theme.gold : theme.surface} stroke={hl ? theme.gold : theme.ink} strokeWidth={SW} />
            <T x={0} y={up ? -84 : 100} size={32} weight={700} font={FONTS.display} fill={hl ? theme.goldText : theme.ink}>{e.label}</T>
            {e.sub && <T x={0} y={up ? -122 : 136} size={26} weight={500} fill={theme.muted}>{e.sub}</T>}
          </g>
        );
      })}
    </g>
  );
}

// ---------- graph2: axes + a curve that draws itself, a travelling point and a tangent whose slope is read out ----------
// props: fn (expression in x), xr, yr, color. state: draw, x (point x or null), tangent 0..1, slopeLabel
function evalFn(src, x) {
  if (!/^[0-9xX+\-*/^().\s,a-z]*$/.test(src)) throw Error(`graph2: unsafe fn "${src}"`);
  const expr = src.replace(/\^/g, '**').replace(/\b(sin|cos|tan|abs|sqrt|exp|log|pow|min|max)\b/g, 'Math.$1').replace(/\bpi\b/g, 'Math.PI');
  // eslint-disable-next-line no-new-func
  return Function('x', `"use strict"; return (${expr});`)(x);
}
function Graph2({ s, a, w, h, t }) {
  const xr = a.xr ?? [-4, 4], yr = a.yr ?? [-2, 8];
  const px = (x) => lerp(40, w - 30, (x - xr[0]) / (xr[1] - xr[0])), py = (y) => lerp(h - 36, 24, (y - yr[0]) / (yr[1] - yr[0]));
  const c = col(a.curveColor ?? 'teal');
  const N = 120, pts = [];
  for (let i = 0; i <= N; i++) { const x = lerp(xr[0], xr[1], i / N); let y; try { y = evalFn(a.fn ?? 'x^2', x); } catch { y = NaN; } if (Number.isFinite(y)) pts.push([x, y]); }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(' ');
  const gx = []; for (let k = Math.ceil(xr[0]); k <= xr[1]; k++) gx.push(k);
  const gy = []; for (let k = Math.ceil(yr[0]); k <= yr[1]; k++) gy.push(k);
  const hasPt = s.x != null && s.x !== '';
  const X = Number(s.x ?? 0), Y = hasPt ? evalFn(a.fn ?? 'x^2', X) : 0, eps = 1e-3;
  const slope = hasPt ? (evalFn(a.fn ?? 'x^2', X + eps) - evalFn(a.fn ?? 'x^2', X - eps)) / (2 * eps) : 0;
  const tu = clamp(s.tangent ?? 0), len = 1.1 * tu;
  return (
    <g>
      {gx.map((k) => <line key={`x${k}`} x1={px(k)} y1={24} x2={px(k)} y2={h - 36} stroke={theme.dot} strokeWidth={2.5} />)}
      {gy.map((k) => <line key={`y${k}`} x1={40} y1={py(k)} x2={w - 30} y2={py(k)} stroke={theme.dot} strokeWidth={2.5} />)}
      <line x1={40} y1={py(0)} x2={w - 30} y2={py(0)} stroke={theme.ink} strokeWidth={SW} />
      <line x1={px(0)} y1={24} x2={px(0)} y2={h - 36} stroke={theme.ink} strokeWidth={SW} />
      <path d={d} fill="none" stroke={c} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - EASE_EDITORIAL(clamp(s.draw ?? 1))} />
      {hasPt && tu > 0 && <line x1={px(X - len)} y1={py(Y - slope * len)} x2={px(X + len)} y2={py(Y + slope * len)} stroke={theme.gold} strokeWidth={4.5} strokeLinecap="round" />}
      {hasPt && <g transform={`translate(${px(X)} ${py(Y)})`}><circle r={20} fill={theme.gold} opacity={0.22} /><circle r={10} fill={theme.gold} stroke={theme.surface} strokeWidth={3} /></g>}
      {hasPt && tu > 0.5 && <T x={Math.min(w - 120, px(X) + 40)} y={py(Y) - 54} size={34} anchor="start" weight={700} fill={theme.goldText} font={FONTS.display}>{s.slopeLabel ?? `slope ${Math.round(slope * 10) / 10}`}</T>}
    </g>
  );
}

// ---------- shape: a polygon that draws itself with labelled vertices, equal-side ticks, a right-angle mark and a fill ----------
// props: pts [[x,y]..] in 0..1, labels [..], ticks [edge indices], right (vertex index). state: draw, fill, hl (edge index)
function Shape({ s, a, w, h, t }) {
  const pts = (a.pts ?? [[0.2, 0.8], [0.8, 0.8], [0.5, 0.15]]).map(([x, y]) => [x * w, y * h]);
  const n = pts.length;
  const D = EASE_EDITORIAL(clamp(s.draw ?? 1)) * n;
  const c = col(a.color ?? 'teal');
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + ' Z';
  return (
    <g>
      {(s.fill ?? 0) > 0.01 && <path d={path} fill={c} opacity={0.16 * clamp(s.fill)} />}
      {pts.map(([x, y], i) => {
        const [x2, y2] = pts[(i + 1) % n];
        const u = clamp(D - i);
        if (u <= 0) return null;
        const hl = Math.round(s.hl ?? -1) === i;
        const ex = lerp(x, x2, u), ey = lerp(y, y2, u);
        const mx = (x + x2) / 2, my = (y + y2) / 2;
        const dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={ex} y2={ey} stroke={hl ? theme.gold : c} strokeWidth={hl ? 6 : 4.5} strokeLinecap="round" />
            {(a.ticks ?? []).includes(i) && u >= 1 && <line x1={mx + nx * 14 - dx / L * 0} y1={my + ny * 14} x2={mx - nx * 14} y2={my - ny * 14} stroke={theme.ink} strokeWidth={SW} />}
          </g>
        );
      })}
      {pts.map(([x, y], i) => {
        const u = popIn(clamp(D - i + 0.4));
        if (u <= 0) return null;
        const ox = x < w / 2 ? -34 : 34, oy = y < h / 2 ? -22 : 44;
        return (
          <g key={`v${i}`} transform={`translate(${x} ${y}) scale(${u})`}>
            <circle r={9} fill={theme.ink} />
            {a.labels?.[i] && <T x={ox} y={oy} size={34} font={FONTS.display} italic>{a.labels[i]}</T>}
          </g>
        );
      })}
      {a.right != null && D >= n && (() => {
        const i = a.right, [x, y] = pts[i], [px_, py_] = pts[(i + n - 1) % n], [qx, qy] = pts[(i + 1) % n];
        const u1 = [px_ - x, py_ - y], u2 = [qx - x, qy - y], l1 = Math.hypot(...u1) || 1, l2 = Math.hypot(...u2) || 1, k = 26;
        const A = [x + u1[0] / l1 * k, y + u1[1] / l1 * k], B = [x + u2[0] / l2 * k, y + u2[1] / l2 * k], C = [A[0] + B[0] - x, A[1] + B[1] - y];
        return <path d={`M${A[0]} ${A[1]} L${C[0]} ${C[1]} L${B[0]} ${B[1]}`} fill="none" stroke={theme.ink} strokeWidth={SW} />;
      })()}
    </g>
  );
}

// ---------- fractionbar: one whole cut into equal parts, parts shaded; also circle (pie) mode ----------
// props: mode ('bar'|'pie'). state: cuts (tweened), shade (count of parts shaded), compare (second bar cuts)
function FractionBar({ s, a, w, h, t }) {
  const mode = a.mode ?? 'bar';
  const cuts = Math.max(1, Math.round(s.cuts ?? 1)), cutU = (s.cuts ?? 1) - Math.floor(s.cuts ?? 1);
  const shade = s.shade ?? 0;
  if (mode === 'pie') {
    const r = Math.min(w, h) * 0.42, cx = w / 2, cy = h / 2;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={theme.surface} stroke={theme.ink} strokeWidth={SW + 1} />
        {Array.from({ length: cuts }, (_, i) => {
          const a0 = (i / cuts) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / cuts) * Math.PI * 2 - Math.PI / 2;
          const sh = clamp(shade - i);
          const path = `M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
          const am = (a0 + a1) / 2;
          return <path key={i} d={path} fill={theme.tealFill} fillOpacity={sh} stroke={theme.ink} strokeWidth={cuts > 1 ? SW : 0} transform={`translate(${Math.cos(am) * sh * 14} ${Math.sin(am) * sh * 14})`} />;
        })}
      </g>
    );
  }
  const bw = w * 0.86, bh = Math.min(h * 0.55, 150), x0 = (w - bw) / 2, y0 = (h - bh) / 2;
  return (
    <g>
      {Array.from({ length: cuts }, (_, i) => {
        const sh = clamp(shade - i);
        return <rect key={i} x={x0 + (i * bw) / cuts} y={y0} width={bw / cuts} height={bh} fill={theme.tealFill} fillOpacity={sh} stroke={theme.ink} strokeWidth={SW} />;
      })}
      <rect x={x0} y={y0} width={bw} height={bh} fill="none" stroke={theme.ink} strokeWidth={SW + 1} rx={4} />
    </g>
  );
}

// ---------- ladder: a pattern of rows (a x b = r) that steps down or up; question rows stay "?" until filled ----------
// props: rows [{a, b, r, q?}], op ('\u00d7'), delta ('\u22123' shown between rows), size. state: show (rows revealed), hl (row index), fill (question rows resolved), arrows 0..1
function Ladder({ s, a, w, h, t }) {
  const rows = a.rows ?? [], size = a.size ?? 54, op = a.op ?? '\u00d7';
  const rh = Math.min(h / (rows.length + 0.3), size * 2.0), y0 = (h - rh * rows.length) / 2;
  const cx = w * 0.42;
  const neg = (r) => String(r).startsWith('-') || String(r).startsWith('\u2212');
  const fix = (x) => String(x).replace(/^-/, '\u2212');
  let qn = 0;
  return (
    <g>
      {rows.map((r, i) => {
        const u = popIn(clamp((s.show ?? rows.length) - i));
        if (u <= 0.01) return null;
        const y = y0 + rh * i + rh / 2;
        const qi = r.q ? qn++ : -1;
        const open = r.q && (s.fill ?? 0) <= qi;
        const reveal = r.q ? popIn(clamp((s.fill ?? 0) - qi)) : 1;
        const hl = Math.round(s.hl ?? -1) === i;
        const ans = open ? '?' : fix(r.r);
        const c = open ? theme.muted : neg(r.r) ? theme.goldText : theme.teal;
        return (
          <g key={i} transform={`translate(0 ${(1 - u) * 18})`} opacity={clamp(u * 1.6)}>
            {hl && <rect x={cx - w * 0.4} y={y - rh * 0.44} width={w * 0.8} height={rh * 0.88} rx={18} fill={theme.goldFill} stroke={theme.gold} strokeWidth={SW} />}
            <T x={cx - 150} y={y + size * 0.34} size={size} weight={600} anchor="end" font={FONTS.display}>{fix(r.a)}</T>
            <T x={cx - 100} y={y + size * 0.34} size={size} fill={theme.muted}>{op}</T>
            <T x={cx - 40} y={y + size * 0.34} size={size} weight={600} anchor="middle" font={FONTS.display}>{fix(r.b)}</T>
            <T x={cx + 20} y={y + size * 0.34} size={size} fill={theme.muted}>=</T>
            <g transform={`translate(${cx + 100} ${y + size * 0.34}) scale(${open ? 1 : 0.9 + 0.1 * reveal})`}>
              <T x={0} y={0} size={size} weight={700} fill={c} font={FONTS.display}>{ans}</T>
            </g>
          </g>
        );
      })}
      {a.delta && rows.slice(1).map((r, i) => {
        const u = clamp((s.arrows ?? 0) * 1.4 - i * 0.12) * clamp((s.show ?? rows.length) - (i + 1));
        if (u <= 0.02) return null;
        const y1 = y0 + rh * i + rh / 2 + rh * 0.12, y2 = y0 + rh * (i + 1) + rh / 2 - rh * 0.12, x = cx + 220;
        return (
          <g key={`d${i}`} opacity={u}>
            <path d={`M${x} ${y1} C ${x + 52} ${y1}, ${x + 52} ${y2}, ${x + 8} ${y2}`} fill="none" stroke={theme.gold} strokeWidth={SW + 0.5} strokeLinecap="round" />
            <path d={`M${x + 22} ${y2 - 12} L${x + 6} ${y2} L${x + 24} ${y2 + 10}`} fill="none" stroke={theme.gold} strokeWidth={SW + 0.5} strokeLinecap="round" strokeLinejoin="round" />
            <T x={x + 72} y={(y1 + y2) / 2 + 10} size={34} anchor="start" weight={700} fill={theme.goldText} font={FONTS.display}>{a.delta}</T>
          </g>
        );
      })}
    </g>
  );
}

// ---------- turn: a number line with an arrow that swings through a half-turn about zero (multiplying by minus one) ----------
// props: v (arrow length in units), min, max, label. state: angle in half-turns 0..2 (0 = pointing at +len, 1 = at -len, 2 = back at +len), len (defaults to v; tween it to stretch), ghost 0..1 (faint copy of the start)
function Turn({ s, a, w, h, t }) {
  const v = s.len ?? a.v ?? 3, min = a.min ?? -7, max = a.max ?? 7;
  const px = (x) => lerp(50, w - 50, (x - min) / (max - min)), y0 = h * 0.66;
  const ang = Math.max(0, Math.min(2, s.angle ?? 0)) * Math.PI;
  const L = px(v) - px(0);
  const tipX = px(0) + L * Math.cos(ang), tipY = y0 - L * Math.sin(ang) * 0.82;
  const val = Math.round(v * Math.cos(ang) * 10) / 10;
  const arcN = 40, arc = [];
  for (let i = 0; i <= arcN; i++) { const th = (ang * i) / arcN; arc.push(`${i ? 'L' : 'M'}${(px(0) + L * Math.cos(th)).toFixed(1)} ${(y0 - L * Math.sin(th) * 0.82).toFixed(1)}`); }
  const ticks = []; for (let k = Math.ceil(min); k <= max; k++) ticks.push(k);
  const head = Math.atan2(y0 - tipY, tipX - px(0)); // direction of the arrow in screen space
  const hx = (d) => tipX - 26 * Math.cos(head + d), hy = (d) => tipY + 26 * Math.sin(head + d);
  const lab = (x) => (x < 0 ? '\u2212' : '') + Math.abs(x);
  return (
    <g>
      <line x1={36} y1={y0} x2={w - 36} y2={y0} stroke={theme.ink} strokeWidth={SW} strokeLinecap="round" />
      {ticks.map((k) => (
        <g key={k}>
          <line x1={px(k)} y1={y0 - 12} x2={px(k)} y2={y0 + 12} stroke={k === 0 ? theme.ink : theme.muted} strokeWidth={k === 0 ? 4 : 2.5} />
          <T x={px(k)} y={y0 + 54} size={28} weight={k === 0 ? 700 : 500} fill={k === 0 ? theme.ink : theme.muted}>{lab(k)}</T>
        </g>
      ))}
      {(s.ghost ?? 0) > 0.02 && <line x1={px(0)} y1={y0} x2={px(v)} y2={y0} stroke={theme.muted} strokeWidth={SW} strokeDasharray="4 10" strokeLinecap="round" opacity={clamp(s.ghost)} />}
      {ang > 0.02 && <path d={arc.join(' ')} fill="none" stroke={theme.gold} strokeWidth={SW} strokeDasharray="3 11" strokeLinecap="round" opacity={0.8} />}
      <line x1={px(0)} y1={y0} x2={tipX} y2={tipY} stroke={val < -0.05 ? theme.goldText : theme.teal} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${hx(0.5)} ${hy(0.5)} L${tipX} ${tipY} L${hx(-0.5)} ${hy(-0.5)}`} fill="none" stroke={val < -0.05 ? theme.goldText : theme.teal} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={px(0)} cy={y0} r={11} fill={theme.ink} />
      <T x={tipX} y={Math.min(tipY, y0 - 30) - 26 + idle(t, 2, 2)} size={44} weight={700} fill={val < -0.05 ? theme.goldText : theme.teal} font={FONTS.display}>{lab(val)}</T>
      {a.label && <T x={w / 2} y={h * 0.14} size={36} weight={700} fill={theme.muted} spacing={2}>{a.label}</T>}
    </g>
  );
}

export const GENERATORS = { chips: Chips, meter: Meter, tiles: Tiles, tree: Tree, timeline: Timeline, graph2: Graph2, shape: Shape, fractionbar: FractionBar, ladder: Ladder, turn: Turn };
export const GEN_NAMES = Object.keys(GENERATORS);

export function Visual({ a, s, w, h, t }) {
  const G = GENERATORS[a.gen];
  if (!G) return null;
  return <G s={s} a={{ ...(a.props ?? {}), color: a.color }} w={w} h={h} t={t} />;
}
