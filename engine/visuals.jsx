// G5/G6: parameterized visual generators driven by keyframeable state `s` (from stateAt). Pure geometry/SVG functions
// on theme tokens so every lesson generates fresh visuals on light paper with phone-readable strokes (>= 3 px) and type (>= 36 px labels, never < 26 px).
import React from 'react';
import { SyntaxRail } from './syntax-rail.jsx';
import { FLOORS, FONTS, theme } from './theme.mjs';
import { clamp, EASE_EDITORIAL, spring, SPRINGS } from './presets.mjs';

const SW = 4; // >= FLOORS.minGraphStroke (3)
const lerp = (a, b, u) => a + (b - a) * u;
const popIn = (u) => {
  const k = clamp(u);
  return k <= 0 ? 0 : k >= 1 ? 1 : spring(k * 0.55, SPRINGS.expressive);
};
const col = (name, def = theme.teal) => theme[name] ?? def;
const idle = (t, amp = 3, spd = 1.4) => Math.sin(t * spd) * amp;

const T = ({ x, y, size = FLOORS.minLabel + 3, weight = 600, fill = theme.ink, anchor = 'middle', font = FONTS.sans, italic = false, spacing = 0, role = 'label', halo = false, children }) => (
  <text
    data-role={role}
    x={x}
    y={y}
    fill={fill}
    fontFamily={font}
    fontSize={Math.max(FLOORS.minText, size)}
    fontWeight={weight}
    fontStyle={italic ? 'italic' : 'normal'}
    letterSpacing={spacing}
    textAnchor={anchor}
    {...(halo ? { stroke: theme.bg, strokeWidth: 10, strokeLinejoin: 'round', paintOrder: 'stroke' } : {})}
  >
    {children}
  </text>
);

function niceStep(span) {
  const raw = Math.max(1e-5, span) / 4.2;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const step = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  return step * pow;
}

function fmtNum(v, step) {
  if (Math.abs(v) < 1e-9) return '0';
  const decimals = step >= 1 ? 0 : Math.min(4, Math.max(1, -Math.floor(Math.log10(step)) + 1));
  const neg = v < 0 ? '\u2212' : '';
  return neg + Number(Math.abs(v).toFixed(decimals)).toString();
}

// ---------- chips: concrete counters (dots/blocks/beans) that count up, colour-highlight, cancel in pairs, or regroup ----------
function Chips({ s, a, w, h, t }) {
  const cols = a.cols ?? Math.max(1, Math.ceil(Math.sqrt(a.count ?? 12)));
  const n = Math.min(a.count ?? 12, 48);
  const rows = Math.ceil(n / cols);
  const show = s.show ?? n;
  const r = Math.min((w * 0.78) / (cols * 2.7), (h * 0.68) / (rows * 2.7), 38);
  const gapX = r * 2.55, gapY = r * 2.55;
  const x0 = w / 2 - ((cols - 1) * gapX) / 2, y0 = h / 2 - ((rows - 1) * gapY) / 2;
  const hl = Math.round(s.hl ?? -1);
  const cross = clamp(s.cross ?? 0);
  const pairs = Math.floor(clamp(s.pairs ?? 0));
  const labels = a.labels ?? [];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const u = popIn(clamp(show - i));
        if (u <= 0.01) return null;
        const c = i % cols, rw = Math.floor(i / cols);
        const cx = x0 + c * gapX + (s.spread ? (c - (cols - 1) / 2) * s.spread : 0);
        const cy = y0 + rw * gapY + (i === hl ? -6 + idle(t, 3, 2) : 0);
        const isPair = i < pairs * 2;
        const isCross = isPair || (a.cross && a.cross.includes(i) && cross > 0);
        const fill = i === hl ? theme.goldFill : isPair ? theme.roseFill : theme.tealFill;
        const stroke = i === hl ? theme.gold : isPair ? theme.rose : col(a.color);
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${u})`} opacity={isPair ? 1 - cross * 0.55 : 1}>
            <circle r={r} fill={fill} stroke={stroke} strokeWidth={i === hl ? SW + 1 : SW} />
            {labels[i] && (
              <T x={0} y={12} size={Math.max(FLOORS.minLabel, r * 0.9)} weight={700} fill={stroke}>
                {labels[i]}
              </T>
            )}
            {isCross && cross > 0 && (
              <path
                d={`M${-r * 0.65} ${-r * 0.65} L${r * 0.65} ${r * 0.65}`}
                stroke={theme.rose}
                strokeWidth={SW + 1}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - cross}
              />
            )}
          </g>
        );
      })}
      {a.caption && <T x={w / 2} y={h - 14} size={42} weight={600} fill={theme.muted}>{a.caption}</T>}
    </g>
  );
}

// ---------- meter: gauge / thermometer / battery bar that fills to any target ----------
function Meter({ s, a, w, h, t }) {
  const min = a.min ?? 0, max = a.max ?? 100, val = s.value ?? min;
  const f = clamp((val - min) / Math.max(1e-6, max - min));
  const bw = w * 0.78, bh = 58, x0 = (w - bw) / 2, y0 = h * 0.5 - bh / 2;
  const c = val < 0 ? theme.gold : col(a.color);
  return (
    <g>
      <rect x={x0} y={y0} width={bw} height={bh} rx={bh / 2} fill={theme.surface} stroke={theme.line} strokeWidth={SW} />
      <rect x={x0} y={y0} width={Math.max(bh, bw * f)} height={bh} rx={bh / 2} fill={c} opacity={0.9} />
      {(a.marks ?? []).map((m, i) => {
        const mx = lerp(x0, x0 + bw, clamp((m.at - min) / (max - min)));
        return (
          <g key={i}>
            <line x1={mx} y1={y0 - 16} x2={mx} y2={y0 + bh + 16} stroke={theme.ink} strokeWidth={SW} />
            <T x={mx} y={y0 + bh + 54} size={42} fill={theme.muted}>{m.label}</T>
          </g>
        );
      })}
      <T x={lerp(x0 + 30, x0 + bw - 30, f)} y={y0 - 26} size={44} weight={700} fill={c} font={FONTS.display}>
        {a.unit === '$' ? `$${Math.round(val)}` : `${Math.round(val)}${a.unit ?? ''}`}
      </T>
      {a.label && <T x={w / 2} y={y0 - 82} size={42} fill={theme.muted}>{a.label}</T>}
    </g>
  );
}

// ---------- tiles: letter/word/fraction blocks that assemble, slide apart or swap ----------
function Tiles({ s, a, w, h, t }) {
  const list = a.tiles ?? a.words ?? [];
  const gap = s.gap ?? 18;
  const maxLen = Math.max(1, ...list.map((it) => Math.max(String(typeof it === 'object' && it !== null ? it.t : it).length, String(typeof it === 'object' && it !== null && it.alt ? it.alt : '').length)));
  const maxTw = maxLen <= 2 ? 150 : maxLen <= 3 ? 220 : 260;
  const tw = Math.min(maxTw, (w - 40 - gap * Math.max(0, list.length - 1)) / Math.max(1, list.length)), th = 108;
  const order = a.swap ?? list.map((_, i) => i);
  const tot = list.length * tw + Math.max(0, list.length - 1) * gap;
  const x0 = (w - tot) / 2, y0 = h * 0.5 - th / 2;
  const hl = Math.round(s.hl ?? -1);
  const altStep = s.alt ?? 0;
  const mark = s.mark ?? '';
  const altIndices = list.reduce((acc, it, idx) => {
    if (typeof it === 'object' && it !== null && it.alt) acc.push(idx);
    return acc;
  }, []);
  return (
    <g>
      {list.map((item, i) => {
        const altRank = altIndices.indexOf(i);
        const showAlt = altRank >= 0 && (altIndices.length === 1 ? altStep >= 0.5 : altStep >= altRank + 1);
        const txt = typeof item === 'object' && item !== null ? (showAlt ? item.alt : item.t) : String(item);
        const slot = order.indexOf(i);
        const x = lerp(x0 + i * (tw + gap), x0 + slot * (tw + gap), clamp(s.swap ?? 0));
        const lift = slot !== i ? -Math.sin(Math.PI * clamp(s.swap ?? 0)) * 52 : 0;
        const isHl = i === hl;
        const border = isHl ? theme.gold : mark === 'ok' ? theme.teal : mark === 'bad' ? theme.rose : theme.ink;
        const fill = isHl ? theme.goldFill : mark === 'bad' ? theme.roseFill : theme.surface;
        const chars = Math.max(1, txt.length);
        const fs = Math.max(32, Math.min(54, tw * 0.56, (tw * 0.76) / (chars * 0.58)));
        return (
          <g key={i} transform={`translate(${x} ${y0 + lift}) scale(${popIn(clamp((s.show ?? list.length) - i))})`}>
            <rect
              width={tw}
              height={th}
              rx={16}
              fill={fill}
              stroke={border}
              strokeWidth={isHl || mark ? SW + 1 : SW}
            />
            <T x={tw / 2} y={th * 0.64} size={fs} weight={700} font={FONTS.display}>
              {txt}
            </T>
          </g>
        );
      })}
      {a.label && <T x={w / 2} y={y0 - 34} size={42} weight={600} fill={theme.muted}>{a.label}</T>}
    </g>
  );
}

// ---------- tree: sentence syntax tree or factor tree drawn in open editorial nodes ----------
function Tree({ s, a, w, h, t }) {
  const nodes = a.nodes ?? [];
  const edges = a.edges ?? [];
  const D = EASE_EDITORIAL(clamp(s.draw ?? 1));
  const hl = Math.round(s.hl ?? -1);
  const pos = (n) => [n.x * w, Math.max(48, Math.min(h - 48, n.y * h + 18))];
  return (
    <g>
      {edges.map(([i, j], k) => {
        const p1 = pos(nodes[i]), p2 = pos(nodes[j]);
        const u = clamp(D * (edges.length + 1) - k);
        if (u <= 0) return null;
        return (
          <line
            key={k}
            x1={p1[0]}
            y1={p1[1]}
            x2={lerp(p1[0], p2[0], u)}
            y2={lerp(p1[1], p2[1], u)}
            stroke={theme.ink}
            strokeWidth={SW}
            strokeLinecap="round"
          />
        );
      })}
      {nodes.map((n, i) => {
        const [x, y] = pos(n);
        const u = popIn(clamp(D * (nodes.length + 0.5) - i * 0.6));
        if (u <= 0.01) return null;
        const hl_ = i === hl;
        const c = hl_ ? theme.gold : col(n.color, theme.ink);
        const fs = Math.max(FLOORS.minLabel, n.size ?? 38);
        const bw = Math.max(150, String(n.label).length * fs * 0.62 + 44);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${u})`} opacity={clamp(u * 2)}>
            <rect
              x={-bw / 2}
              y={-36}
              width={bw}
              height={72}
              rx={14}
              fill={hl_ ? theme.goldFill : theme.surface}
              stroke={c}
              strokeWidth={hl_ ? SW + 1 : SW}
            />
            <T x={0} y={fs * 0.34} size={fs} weight={700} fill={hl_ ? theme.goldText : c} font={FONTS.display}>
              {n.label}
            </T>
          </g>
        );
      })}
    </g>
  );
}

// ---------- timeline: an axis that draws itself; events pop cleanly with >= 36px titles ----------
function Timeline({ s, a, w, h, t }) {
  const ev = a.events ?? [];
  const y = h * 0.54, x0 = 70, x1 = w - 70, p = clamp(s.progress ?? 1);
  return (
    <g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={theme.line} strokeWidth={6} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={lerp(x0, x1, EASE_EDITORIAL(p))} y2={y} stroke={theme.ink} strokeWidth={5} strokeLinecap="round" />
      <circle cx={lerp(x0, x1, EASE_EDITORIAL(p))} cy={y} r={11} fill={theme.gold} />
      {ev.map((e, i) => {
        const u = popIn(clamp((EASE_EDITORIAL(p) - e.at) * 8 + 0.2 * (p >= 1 ? 5 : 0)));
        if (u <= 0.01) return null;
        const x = lerp(x0, x1, e.at), up = i % 2 === 0;
        const hl = Math.round(s.hl ?? -1) === i;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${u})`}>
            <line x1={0} y1={0} x2={0} y2={up ? -68 : 68} stroke={hl ? theme.gold : theme.ink} strokeWidth={SW} />
            <circle r={hl ? 16 : 12} fill={hl ? theme.gold : theme.surface} stroke={hl ? theme.gold : theme.ink} strokeWidth={SW} />
            <T x={0} y={up ? -90 : 112} size={42} weight={700} font={FONTS.display} fill={hl ? theme.goldText : theme.ink}>{e.label}</T>
            {e.sub && <T x={0} y={up ? -134 : 154} size={28} weight={600} fill={theme.muted} role="sub">{e.sub}</T>}
          </g>
        );
      })}
    </g>
  );
}

// ---------- graph2: axes + a curve that draws itself AND cleanly re-renders at any zoom scale (G5b) ----------
// props: fn (expression in x), xr, yr, focus [fx, fy], curveColor, inset. state: draw, x, tangent 0..1, zoom >= 1, slopeLabel
function evalFn(src, x) {
  if (!/^[0-9xX+\-*/^().\s,a-z]*$/.test(src)) throw Error(`graph2: unsafe fn "${src}"`);
  const expr = src.replace(/\^/g, '**').replace(/\b(sin|cos|tan|abs|sqrt|exp|log|pow|min|max)\b/g, 'Math.$1').replace(/\bpi\b/g, 'Math.PI');
  // eslint-disable-next-line no-new-func
  return Function('x', `"use strict"; return (${expr});`)(x);
}

function Graph2({ s, a, w, h, t }) {
  const fn = a.fn ?? 'x^2';
  const baseXr = a.xr ?? [-4, 4];
  const baseYr = a.yr ?? [-2, 8];
  const zoom = Math.max(1, Number(s.zoom ?? a.zoom ?? 1));
  const hasPt = s.x != null && s.x !== '';
  const X = Number(s.x ?? a.focus?.[0] ?? 1);
  const Y = evalFn(fn, X);
  const fx = a.focus?.[0] ?? X;
  const fy = a.focus?.[1] ?? Y;

  const baseCx = (baseXr[0] + baseXr[1]) / 2;
  const baseCy = (baseYr[0] + baseYr[1]) / 2;
  const panU = clamp((zoom - 1) / 2.2);
  const cx = lerp(baseCx, fx, panU);
  const cy = lerp(baseCy, fy, panU);
  const spanX = (baseXr[1] - baseXr[0]) / zoom;
  const spanY = (baseYr[1] - baseYr[0]) / zoom;
  const xr = [cx - spanX / 2, cx + spanX / 2];
  const yr = [cy - spanY / 2, cy + spanY / 2];

  const padL = 74, padR = 36, padT = 54, padB = 54;
  const px = (x) => lerp(padL, w - padR, (x - xr[0]) / (xr[1] - xr[0]));
  const py = (y) => lerp(h - padB, padT, (y - yr[0]) / (yr[1] - yr[0]));
  const c = col(a.curveColor ?? 'teal');

  // Re-sample 180 points over the active zoomed [xr0, xr1] window so curves never pixelate or bend coarsely
  const N = 180, pts = [];
  for (let i = 0; i <= N; i++) {
    const x = lerp(xr[0], xr[1], i / N);
    let y;
    try { y = evalFn(fn, x); } catch { y = NaN; }
    if (Number.isFinite(y)) pts.push([x, y]);
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x).toFixed(2)} ${py(y).toFixed(2)}`).join(' ');

  // Adaptive readable ticks/grid at every scale
  const stepX = niceStep(spanX);
  const stepY = niceStep(spanY);
  const gx = [];
  for (let k = Math.ceil(xr[0] / stepX) * stepX; k <= xr[1] + 1e-9; k += stepX) gx.push(k);
  const gy = [];
  for (let k = Math.ceil(yr[0] / stepY) * stepY; k <= yr[1] + 1e-9; k += stepY) gy.push(k);

  const eps = Math.max(1e-6, spanX * 0.0005);
  const slope = (evalFn(fn, X + eps) - evalFn(fn, X - eps)) / (2 * eps);
  const tu = clamp(s.tangent ?? 0);
  const tanHalfSpan = spanX * 0.36 * tu;
  const clipId = `graph2-clip-${Math.round(w)}-${Math.round(h)}`;

  const showZeroX = xr[0] <= 0 && xr[1] >= 0;
  const showZeroY = yr[0] <= 0 && yr[1] >= 0;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={padL} y={padT} width={w - padL - padR} height={h - padT - padB} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {gx.map((k, idx) => (
          <line key={`gx${idx}`} x1={px(k)} y1={padT} x2={px(k)} y2={h - padB} stroke={theme.dot} strokeWidth={SW} />
        ))}
        {gy.map((k, idx) => (
          <line key={`gy${idx}`} x1={padL} y1={py(k)} x2={w - padR} y2={py(k)} stroke={theme.dot} strokeWidth={SW} />
        ))}
        {showZeroY && <line x1={padL} y1={py(0)} x2={w - padR} y2={py(0)} stroke={theme.ink} strokeWidth={SW} />}
        {showZeroX && <line x1={px(0)} y1={padT} x2={px(0)} y2={h - padB} stroke={theme.ink} strokeWidth={SW} />}

        <path
          d={d}
          fill="none"
          stroke={c}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - EASE_EDITORIAL(clamp(s.draw ?? 1))}
        />

        {hasPt && tu > 0 && (
          <line
            x1={px(X - tanHalfSpan)}
            y1={py(Y - slope * tanHalfSpan)}
            x2={px(X + tanHalfSpan)}
            y2={py(Y + slope * tanHalfSpan)}
            stroke={theme.gold}
            strokeWidth={5}
            strokeLinecap="round"
          />
        )}
        {hasPt && (
          <g transform={`translate(${px(X)} ${py(Y)})`}>
            <circle r={22} fill={theme.gold} opacity={0.22} />
            <circle r={11} fill={theme.gold} stroke={theme.surface} strokeWidth={SW} />
          </g>
        )}
      </g>

      {/* Crisp frame border & axis readouts outside clip */}
      <rect x={padL} y={padT} width={w - padL - padR} height={h - padT - padB} fill="none" stroke={theme.line} strokeWidth={SW} rx={8} />
      {gx.filter((_, i) => i % Math.max(1, Math.ceil(gx.length / 4)) === 0).map((k, idx) => (
        <T key={`tx${idx}`} x={px(k)} y={h - 10} size={32} weight={600} fill={theme.muted} role="sub">
          {fmtNum(k, stepX)}
        </T>
      ))}
      {gy.filter((_, i) => i % Math.max(1, Math.ceil(gy.length / 4)) === 0).map((k, idx) => (
        <T key={`ty${idx}`} x={padL - 12} y={py(k) + 10} size={30} weight={600} anchor="end" fill={theme.muted} role="sub">
          {fmtNum(k, stepY)}
        </T>
      ))}

      {zoom > 1.05 && (
        <T x={padL + 6} y={padT - 16} size={40} anchor="start" weight={700} fill={theme.teal} font={FONTS.mono} halo>
          {`${Math.round(zoom)}x`}
        </T>
      )}
      {hasPt && tu > 0.35 && (
        <T
          x={clamp(px(X) + (slope >= 0 ? 96 : 36), padL + 130, w - padR - 130)}
          y={slope >= 0 ? Math.min(h - padB - 28, py(Y) + 58) : Math.max(padT + 44, py(Y) - 44)}
          size={42}
          weight={700}
          fill={theme.goldText}
          font={FONTS.display}
          halo
        >
          {s.slopeLabel ?? `slope ${Math.round(slope * 10) / 10}`}
        </T>
      )}
    </g>
  );
}

// ---------- shape: polygon with >= 36px vertex labels and >= 3px ticks ----------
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
            {(a.ticks ?? []).includes(i) && u >= 1 && <line x1={mx + nx * 16} y1={my + ny * 16} x2={mx - nx * 16} y2={my - ny * 16} stroke={theme.ink} strokeWidth={SW} />}
          </g>
        );
      })}
      {pts.map(([x, y], i) => {
        const u = popIn(clamp(D - i + 0.4));
        if (u <= 0) return null;
        const ox = x < w / 2 ? -38 : 38, oy = y < h / 2 ? -24 : 46;
        return (
          <g key={`v${i}`} transform={`translate(${x} ${y}) scale(${u})`}>
            <circle r={10} fill={theme.ink} />
            {a.labels?.[i] && <T x={ox} y={oy} size={42} font={FONTS.display} italic>{a.labels[i]}</T>}
          </g>
        );
      })}
      {a.right != null && D >= n && (() => {
        const i = a.right, [x, y] = pts[i], [px_, py_] = pts[(i + n - 1) % n], [qx, qy] = pts[(i + 1) % n];
        const u1 = [px_ - x, py_ - y], u2 = [qx - x, qy - y], l1 = Math.hypot(...u1) || 1, l2 = Math.hypot(...u2) || 1, k = 30;
        const A = [x + u1[0] / l1 * k, y + u1[1] / l1 * k], B = [x + u2[0] / l2 * k, y + u2[1] / l2 * k], C = [A[0] + B[0] - x, A[1] + B[1] - y];
        return <path d={`M${A[0]} ${A[1]} L${C[0]} ${C[1]} L${B[0]} ${B[1]}`} fill="none" stroke={theme.ink} strokeWidth={SW} />;
      })()}
    </g>
  );
}

// ---------- fractionbar: one whole cut into equal parts ----------
function FractionBar({ s, a, w, h, t }) {
  const mode = a.mode ?? 'bar';
  const cuts = Math.max(1, Math.round(s.cuts ?? 1));
  const shade = s.shade ?? s.shaded ?? 0;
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
  const bw = w * 0.86, bh = Math.min(h * 0.55, 160), x0 = (w - bw) / 2, y0 = (h - bh) / 2;
  return (
    <g>
      {Array.from({ length: cuts }, (_, i) => {
        const sh = clamp(shade - i);
        return <rect key={i} x={x0 + (i * bw) / cuts} y={y0} width={bw / cuts} height={bh} fill={theme.tealFill} fillOpacity={sh} stroke={theme.ink} strokeWidth={SW} />;
      })}
      <rect x={x0} y={y0} width={bw} height={bh} fill="none" stroke={theme.ink} strokeWidth={SW + 1} rx={4} />
      {a.label && <T x={w / 2} y={y0 - 28} size={42} weight={600} fill={theme.muted}>{a.label}</T>}
    </g>
  );
}

// ---------- ladder: pattern rows ----------
function Ladder({ s, a, w, h, t }) {
  const rows = a.rows ?? [], size = Math.max(40, a.size ?? 54), op = a.op ?? '\u00d7';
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
        if (typeof r === 'string') {
          const labelSize = Math.max(36, Math.min(size, rh * 0.72));
          const lit = Math.round(s.hl ?? -1) === i;
          return (
            <g key={i} transform={`translate(0 ${(1 - u) * 18})`} opacity={clamp(u * 1.6)}>
              <circle cx={w * 0.16} cy={y} r={Math.min(24, rh * 0.37)} fill={lit ? theme.goldFill : theme.surface} stroke={lit ? theme.gold : theme.teal} strokeWidth={SW} />
              <T x={w * 0.16} y={y + 13} size={36} weight={700} role="label">{i + 1}</T>
              <T x={w * 0.24} y={y + labelSize * 0.34} size={labelSize} weight={600} anchor="start" role="label">{r}</T>
            </g>
          );
        }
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
            <T x={x + 74} y={(y1 + y2) / 2 + 12} size={42} anchor="start" weight={700} fill={theme.goldText} font={FONTS.display}>{a.delta}</T>
          </g>
        );
      })}
    </g>
  );
}

// ---------- turn: number line with half-turn swing (all ticks >= 36px, strokes >= 3.5px) ----------
function Turn({ s, a, w, h, t }) {
  const v = s.len ?? a.v ?? 3, min = a.min ?? -7, max = a.max ?? 7;
  const px = (x) => lerp(60, w - 60, (x - min) / (max - min)), y0 = h * 0.66;
  const ang = Math.max(0, Math.min(2, s.angle ?? 0)) * Math.PI;
  const L = px(v) - px(0);
  const ry = Math.max(56, Math.min(Math.abs(L) * 0.82, y0 - (a.label ? Math.max(40, h * 0.14) + 38 : 40)));
  const tipX = px(0) + L * Math.cos(ang), tipY = y0 - ry * Math.sin(ang);
  const val = Math.round(v * Math.cos(ang) * 10) / 10;
  const arcN = 40, arc = [];
  for (let i = 0; i <= arcN; i++) { const th = (ang * i) / arcN; arc.push(`${i ? 'L' : 'M'}${(px(0) + L * Math.cos(th)).toFixed(1)} ${(y0 - ry * Math.sin(th)).toFixed(1)}`); }
  const ticks = []; for (let k = Math.ceil(min); k <= max; k++) ticks.push(k);
  const head = Math.atan2(y0 - tipY, tipX - px(0));
  const hx = (d) => tipX - 28 * Math.cos(head + d), hy = (d) => tipY + 28 * Math.sin(head + d);
  const lab = (x) => (x < 0 ? '\u2212' : '') + Math.abs(x);
  return (
    <g>
      <line x1={40} y1={y0} x2={w - 40} y2={y0} stroke={theme.ink} strokeWidth={SW} strokeLinecap="round" />
      {ticks.map((k) => {
        const major = k === 0 || (ticks.length <= 9 || k % 2 === 0);
        return (
          <g key={k}>
            <line x1={px(k)} y1={y0 - 14} x2={px(k)} y2={y0 + 14} stroke={k === 0 ? theme.ink : theme.muted} strokeWidth={k === 0 ? 4.5 : 3.5} />
            {major && <T x={px(k)} y={y0 + 58} size={42} weight={k === 0 ? 700 : 600} fill={k === 0 ? theme.ink : theme.muted}>{lab(k)}</T>}
          </g>
        );
      })}
      {(s.ghost ?? 0) > 0.02 && <line x1={px(0)} y1={y0} x2={px(v)} y2={y0} stroke={theme.muted} strokeWidth={SW} strokeDasharray="4 10" strokeLinecap="round" opacity={clamp(s.ghost)} />}
      {ang > 0.02 && <path d={arc.join(' ')} fill="none" stroke={theme.gold} strokeWidth={SW} strokeDasharray="3 11" strokeLinecap="round" opacity={0.85} />}
      <line x1={px(0)} y1={y0} x2={tipX} y2={tipY} stroke={val < -0.05 ? theme.goldText : theme.teal} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${hx(0.5)} ${hy(0.5)} L${tipX} ${tipY} L${hx(-0.5)} ${hy(-0.5)}`} fill="none" stroke={val < -0.05 ? theme.goldText : theme.teal} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={px(0)} cy={y0} r={12} fill={theme.ink} />
      <T x={tipX} y={Math.min(tipY, y0 - 34) - 28 + idle(t, 2, 2)} size={46} weight={700} fill={val < -0.05 ? theme.goldText : theme.teal} font={FONTS.display}>{lab(val)}</T>
      {a.label && <T x={w / 2} y={h * 0.14} size={42} weight={700} fill={theme.muted} spacing={2}>{a.label}</T>}
    </g>
  );
}

// ---------- balance: keyframeable balance scale with animated tilt + blocks (G6) ----------
function Balance({ s, a, w, h, t }) {
  const cx = w / 2, pivotY = h * 0.34, arm = Math.min(w * 0.34, 290);
  const tilt = s.tilt ?? a.tilt ?? -12;
  const bal = Math.abs(tilt) < 1.2;
  const c = bal ? theme.teal : theme.gold;
  const panR = Math.min(108, arm * 0.42);
  return (
    <g>
      <rect x={cx - 110} y={h * 0.84} width={220} height={20} rx={10} fill={theme.surface} stroke={theme.ink} strokeWidth={SW} />
      <rect x={cx - 10} y={pivotY} width={20} height={h * 0.84 - pivotY} rx={8} fill={theme.line} stroke={theme.ink} strokeWidth={SW} />
      <polygon points={`${cx},${pivotY - 22} ${cx - 24},${pivotY + 14} ${cx + 24},${pivotY + 14}`} fill={c} stroke={theme.ink} strokeWidth={SW} />
      <g transform={`translate(${cx} ${pivotY}) rotate(${tilt})`}>
        <line x1={-arm} y1={0} x2={arm} y2={0} stroke={c} strokeWidth={8} strokeLinecap="round" />
        <g transform={`translate(${-arm} 0) rotate(${-tilt})`}>
          <line x1={0} y1={0} x2={-panR * 0.92} y2={115} stroke={theme.ink} strokeWidth={SW} />
          <line x1={0} y1={0} x2={panR * 0.92} y2={115} stroke={theme.ink} strokeWidth={SW} />
          <path d={`M${-panR} 115 Q0 148 ${panR} 115 Z`} fill={theme.surface} stroke={c} strokeWidth={SW} />
          <T x={0} y={98} size={44} weight={700} font={FONTS.display} fill={theme.ink} halo>{s.leftLabel ?? a.leftLabel ?? '2x'}</T>
        </g>
        <g transform={`translate(${arm} 0) rotate(${-tilt})`}>
          <line x1={0} y1={0} x2={-panR * 0.92} y2={115} stroke={theme.ink} strokeWidth={SW} />
          <line x1={0} y1={0} x2={panR * 0.92} y2={115} stroke={theme.ink} strokeWidth={SW} />
          <path d={`M${-panR} 115 Q0 148 ${panR} 115 Z`} fill={theme.surface} stroke={c} strokeWidth={SW} />
          <T x={0} y={98} size={44} weight={700} font={FONTS.display} fill={theme.ink} halo>{s.rightLabel ?? a.rightLabel ?? '6'}</T>
        </g>
      </g>
      {a.label && <T x={cx} y={h * 0.2} size={42} weight={700} fill={bal ? theme.teal : theme.muted}>{a.label}</T>}
    </g>
  );
}

// ---------- clock: keyframeable clock hands sweeping forward or backward (G6) ----------
function Clock({ s, a, w, h, t }) {
  const cx = w / 2, cy = h * 0.52, r = Math.min(w, h) * 0.34;
  const mins = s.minutes ?? a.minutes ?? 0;
  const minDeg = mins * 6, hrDeg = mins * 0.5;
  const c = mins < 0 ? theme.rose : col(a.color);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={theme.surface} stroke={theme.ink} strokeWidth={SW + 1} />
      {[0, 3, 6, 9].map((hr) => {
        const ang = (hr / 12) * Math.PI * 2 - Math.PI / 2;
        return <T key={hr} x={cx + Math.cos(ang) * (r * 0.76)} y={cy + Math.sin(ang) * (r * 0.76) + 12} size={42} weight={700} fill={theme.muted}>{hr || 12}</T>;
      })}
      <g transform={`translate(${cx} ${cy})`}>
        <line x1={0} y1={10} x2={0} y2={-r * 0.5} stroke={theme.gold} strokeWidth={7} strokeLinecap="round" transform={`rotate(${hrDeg})`} />
        <line x1={0} y1={12} x2={0} y2={-r * 0.74} stroke={theme.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${minDeg})`} />
        <circle r={9} fill={c} />
      </g>
      {(s.label ?? a.label) && <T x={cx} y={h - 14} size={42} weight={700} fill={c}>{s.label ?? a.label}</T>}
    </g>
  );
}

// ---------- vehicle: keyframeable moving car on velocity track (G6) ----------
function Vehicle({ s, a, w, h, t }) {
  const xNorm = clamp(s.x ?? 0.5, 0.14, 0.86);
  const facing = (s.dir ?? a.dir ?? 1) >= 0 ? 1 : -1;
  const cx = xNorm * w, yRoad = h * 0.72;
  const c = facing < 0 ? theme.rose : col(a.color);
  const rot = (xNorm * 360 * facing) % 360;
  return (
    <g>
      <line x1={50} y1={yRoad} x2={w - 50} y2={yRoad} stroke={theme.ink} strokeWidth={SW} strokeLinecap="round" />
      {[-2, -1, 0, 1, 2].map((m) => {
        const mx = lerp(90, w - 90, (m + 2) / 4);
        return (
          <g key={m}>
            <line x1={mx} y1={yRoad - 12} x2={mx} y2={yRoad + 12} stroke={theme.muted} strokeWidth={SW} />
            <T x={mx} y={yRoad + 56} size={42} weight={600} fill={theme.muted}>{m}</T>
          </g>
        );
      })}
      <g transform={`translate(${cx} ${yRoad - 44}) scale(${facing} 1)`}>
        <rect x={-78} y={-24} width={156} height={48} rx={16} fill={theme.surface} stroke={c} strokeWidth={SW} />
        <path d="M-44 -24 L-22 -58 H36 L58 -24 Z" fill={theme.tealFill} stroke={c} strokeWidth={SW} strokeLinejoin="round" />
        <g transform={`translate(-46 24) rotate(${rot})`}>
          <circle r={20} fill={theme.ink} />
          <line x1={-12} y1={0} x2={12} y2={0} stroke={theme.surface} strokeWidth={4} />
        </g>
        <g transform={`translate(46 24) rotate(${rot})`}>
          <circle r={20} fill={theme.ink} />
          <line x1={-12} y1={0} x2={12} y2={0} stroke={theme.surface} strokeWidth={4} />
        </g>
      </g>
      {(s.label ?? a.label) && <T x={w / 2} y={h * 0.16} size={42} weight={700} fill={c}>{s.label ?? a.label}</T>}
    </g>
  );
}

// ---------- person: keyframeable articulated figure on stage (G6) ----------
function Person({ s, a, w, h, t }) {
  const sc = h > 300 ? Math.min(1.45, Math.max(1.0, (h * 0.56) / 150)) : 1;
  const cx = clamp(s.x ?? 0.5, 0.15, 0.85) * w, gy = sc > 1.1 ? h * 0.84 : h * 0.78;
  const pose = s.pose ?? a.pose ?? 'stand';
  const dir = (s.dir ?? 1) >= 0 ? 1 : -1;
  const arm = pose === 'aha' ? -130 : pose === 'think' ? -105 : 22 * Math.sin(t * 5);
  const c = pose === 'oops' ? theme.rose : pose === 'aha' ? theme.gold : col(a.color);
  return (
    <g>
      <line x1={60} y1={gy} x2={w - 60} y2={gy} stroke={theme.line} strokeWidth={SW} strokeLinecap="round" />
      <g transform={`translate(${cx} ${gy - 74 * sc}) scale(${dir * sc} ${sc})`}>
        <line x1={-10} y1={20} x2={-16} y2={74} stroke={theme.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={10} y1={20} x2={16} y2={74} stroke={theme.ink} strokeWidth={8} strokeLinecap="round" />
        <rect x={-18} y={-28} width={36} height={52} rx={14} fill={c} stroke={theme.ink} strokeWidth={SW} />
        <line x1={-18} y1={-16} x2={-38} y2={16} stroke={theme.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${arm} -18 -16)`} />
        <line x1={18} y1={-16} x2={38} y2={16} stroke={theme.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${-arm} 18 -16)`} />
        <circle cx={0} cy={-54} r={22} fill={theme.ink} />
        <circle cx={7} cy={-56} r={3.5} fill={theme.surface} />
        <circle cx={-5} cy={-56} r={3.5} fill={theme.surface} />
      </g>
      {(s.thought ?? a.label) && <T x={cx} y={h * 0.16} size={44} weight={700} fill={c}>{s.thought ?? a.label}</T>}
    </g>
  );
}

// ---------- matrixwarp: live 2D linear transformation lattice, ghost rays, swing arcs, and invariant eigenvector rails ----------
function MatrixWarp({ s, a, w, h, t }) {
  const mat = a.matrix ?? [[2, 1], [1, 2]];
  const [[m00, m01], [m10, m11]] = mat;
  const warp = clamp(s.warp ?? 0, 0, 1);
  const bloom = clamp(s.bloom ?? 1, 0, 1);
  const ghosts = clamp(s.ghosts ?? 0, 0, 1);
  const arcs = clamp(s.arcs ?? 0, 0, 1);
  const focusEigen = clamp(s.focusEigen ?? 0, 0, 1);
  const railsOnly = clamp(s.railsOnly ?? 0, 0, 1);
  const ruler = clamp(s.ruler ?? 0, 0, 1);
  const caption = s.label ?? a.label;

  const spanX = a.range ?? 3.2;
  const padTop = caption ? 64 : 18;
  const padBot = 18;
  const cx = w / 2;
  const cy = padTop + (h - padTop - padBot) / 2;
  const unit = Math.min((w - 110) / (spanX * 2.02), (h - padTop - padBot - 16) / (spanX * 1.92));

  const mapPt = (x, y, u = warp) => {
    const a00 = lerp(1, m00, u);
    const a01 = lerp(0, m01, u);
    const a10 = lerp(0, m10, u);
    const a11 = lerp(1, m11, u);
    const nx = a00 * x + a01 * y;
    const ny = a10 * x + a11 * y;
    return [cx + nx * unit, cy - ny * unit];
  };

  const gridLines = [];
  const gLim = a.gridLim ?? 3;
  const gAlpha = (1 - railsOnly * 0.85) * (1 - focusEigen * 0.52);
  if (a.showGrid !== false && gAlpha > 0.04) {
    for (let k = -gLim; k <= gLim; k++) {
      const major = k === 0;
      const [x1, y1] = mapPt(k, -gLim);
      const [x2, y2] = mapPt(k, gLim);
      const [x3, y3] = mapPt(-gLim, k);
      const [x4, y4] = mapPt(gLim, k);
      gridLines.push(
        <line key={`v-${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? theme.ink : theme.line} strokeWidth={major ? 3.5 : 3} opacity={major ? gAlpha * 0.9 : gAlpha * 0.72} />,
        <line key={`h-${k}`} x1={x3} y1={y3} x2={x4} y4={y4} stroke={major ? theme.ink : theme.line} strokeWidth={major ? 3.5 : 3} opacity={major ? gAlpha * 0.9 : gAlpha * 0.72} />,
      );
    }
  }

  const vecs = a.vectors ?? [
    { x: 1, y: 1, role: 'eigen', color: 'gold', label: '3x' },
    { x: -1, y: 1, role: 'eigen', color: 'teal', label: '1x' },
    { x: 1, y: 0, role: 'ordinary', color: 'muted' },
    { x: 0, y: 1, role: 'ordinary', color: 'muted' },
    { x: 1, y: 0.35, role: 'ordinary', color: 'muted' },
    { x: -0.35, y: 1, role: 'ordinary', color: 'muted' },
    { x: -1, y: -0.35, role: 'ordinary', color: 'muted' },
    { x: 0.35, y: -1, role: 'ordinary', color: 'muted' },
  ];

  const drawArrow = (x0, y0, x1, y1, stroke, sw, op, key) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 6) return null;
    const ang = Math.atan2(dy, dx);
    const hl = Math.min(30, Math.max(18, len * 0.24));
    const p1 = `${(x1 - hl * Math.cos(ang + 0.45)).toFixed(1)},${(y1 - hl * Math.sin(ang + 0.45)).toFixed(1)}`;
    const p2 = `${(x1 - hl * Math.cos(ang - 0.45)).toFixed(1)},${(y1 - hl * Math.sin(ang - 0.45)).toFixed(1)}`;
    return (
      <g key={key} opacity={op}>
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        <polyline points={`${p1} ${x1.toFixed(1)},${y1.toFixed(1)} ${p2}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };

  const trackLine = (v, stroke, key) => {
    const mag = Math.hypot(v.x, v.y) || 1;
    const ux = v.x / mag;
    const uy = v.y / mag;
    const L = Math.max(spanX * 0.95, 3.2);
    const [x1, y1] = mapPt(-ux * L, -uy * L, 0);
    const [x2, y2] = mapPt(ux * L, uy * L, 0);
    return (
      <line
        key={key}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={stroke}
        strokeWidth={4}
        strokeDasharray="10 10"
        opacity={Math.max(focusEigen, railsOnly) * 0.65}
      />
    );
  };

  const clipId = `mw-clip-${Math.round(w)}x${Math.round(h)}`;
  return (
    <g>
      <clipPath id={clipId}><rect x={-16} y={-16} width={w + 32} height={h + 32} rx={12} /></clipPath>
      <g clipPath={`url(#${clipId})`}>
        {gridLines}
        {/* Invariant rail guide tracks */}
        {Math.max(focusEigen, railsOnly) > 0.04 &&
          vecs.filter((v) => v.role === 'eigen').map((v, i) => trackLine(v, col(v.color ?? 'gold'), `rail-${i}`))}

        {/* Ghost baseline rays */}
        {ghosts > 0.04 &&
          vecs.map((v, i) => {
            if (railsOnly > 0.5 && v.role !== 'eigen') return null;
            const [gx, gy] = mapPt(v.x, v.y, 0);
            const gOp = v.role === 'eigen' ? ghosts * 0.65 : ghosts * (1 - focusEigen * 0.65) * 0.5;
            return <line key={`g-${i}`} x1={cx} y1={cy} x2={gx} y2={gy} stroke={theme.muted} strokeWidth={3} strokeDasharray="6 8" opacity={gOp} />;
          })}

        {/* Rose angular swing arcs on ordinary vectors */}
        {arcs > 0.04 && warp > 0.08 &&
          vecs.map((v, i) => {
            if (v.role === 'eigen' || railsOnly > 0.4) return null;
            const [ox, oy] = mapPt(v.x, v.y, 0);
            const [tx, ty] = mapPt(v.x, v.y, warp);
            const a0 = Math.atan2(oy - cy, ox - cx);
            const a1 = Math.atan2(ty - cy, tx - cx);
            const dA = Math.abs(a1 - a0);
            if (dA < 0.05) return null;
            const rArc = Math.min(Math.hypot(ox - cx, oy - cy), 92);
            const sx = cx + rArc * Math.cos(a0);
            const sy = cy + rArc * Math.sin(a0);
            const ex = cx + rArc * Math.cos(a1);
            const ey = cy + rArc * Math.sin(a1);
            const sweep = Math.sin(a1 - a0) >= 0 ? 1 : 0;
            return (
              <path
                key={`arc-${i}`}
                d={`M${sx.toFixed(1)} ${sy.toFixed(1)} A${rArc.toFixed(1)} ${rArc.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
                fill="none"
                stroke={theme.rose}
                strokeWidth={4}
                opacity={arcs * (1 - focusEigen * 0.6)}
              />
            );
          })}

        {/* Transformed vectors */}
        {vecs.map((v, i) => {
          const isEigen = v.role === 'eigen';
          if (railsOnly > 0.85 && !isEigen) return null;
          const staggerStart = i * 0.07;
          const grow = clamp((bloom - staggerStart) / Math.max(0.25, 1 - staggerStart), 0, 1);
          if (grow <= 0.02) return null;
          const [tx, ty] = mapPt(v.x, v.y, warp);
          const x1 = lerp(cx, tx, grow);
          const y1 = lerp(cy, ty, grow);
          const stroke = col(v.color ?? (isEigen ? 'gold' : 'teal'));
          const sw = isEigen ? lerp(6, 10, Math.max(focusEigen, railsOnly)) : 5;
          const op = isEigen ? 1 : (1 - focusEigen * 0.72) * (1 - railsOnly);
          return drawArrow(cx, cy, x1, y1, stroke, sw, op, `vec-${i}`);
        })}

        {/* Origin anchor */}
        <circle cx={cx} cy={cy} r={8.5} fill={theme.ink} />

        {/* Ruler scale ticks on primary eigenvector */}
        {ruler > 0.05 && (() => {
          const ev = vecs.find((v) => v.role === 'eigen') ?? { x: 1, y: 1, color: 'gold' };
          const maxK = Math.max(2, Math.round(ruler * 3));
          return [1, 2, 3].filter((k) => k <= maxK).map((k) => {
            const [rx, ry] = mapPt(ev.x * k, ev.y * k, 0);
            const showLabel = k === 3 || k === 1;
            return (
              <g key={`rk-${k}`} opacity={ruler}>
                <circle cx={rx} cy={ry} r={k === 3 ? 9 : 6} fill={theme.gold} stroke={theme.surface} strokeWidth={3} />
                {showLabel && (
                  <T x={rx + (k === 3 ? 46 : 44)} y={ry + (k === 3 ? 16 : 38)} size={44} weight={800} fill={theme.goldText} font={FONTS.display} halo>
                    {k}x
                  </T>
                )}
              </g>
            );
          });
        })()}

        {/* Label on secondary cobalt eigenvector when rails focus */}
        {Math.max(focusEigen, railsOnly) > 0.35 && (() => {
          const ev2 = vecs.filter((v) => v.role === 'eigen')[1];
          if (!ev2?.label) return null;
          const [lx, ly] = mapPt(ev2.x, ev2.y, warp);
          return (
            <T x={lx - 46} y={ly - 24 + idle(t, 2, 2)} size={44} weight={800} fill={theme.teal} font={FONTS.display} halo>
              {ev2.label}
            </T>
          );
        })()}
      </g>
      {caption && <T x={w / 2} y={42} size={42} weight={700} fill={theme.ink}>{caption}</T>}
    </g>
  );
}

// ---------- comparisonbridge: tactile LIKE/AS suspension arch bridge that morphs into a fused metaphor spotlight ----------
function ComparisonBridge({ s, a, w, h, t }) {
  const leftText = String(s.left ?? a.left ?? 'RUNNER');
  const rightText = String(s.right ?? a.right ?? 'LIGHTNING');
  const bridgeWord = String(s.bridgeWord ?? a.bridgeWord ?? 'LIKE');
  const show = clamp(s.show ?? 1, 0, 1);
  const bridge = clamp(s.bridge ?? 0, 0, 1);
  const fuse = clamp(s.fuse ?? 0, 0, 1);
  const scan = clamp(s.scan ?? 0, 0, 1);
  const caption = s.label ?? a.label;

  const cy = h * (fuse > 0.35 ? 0.61 : 0.63);
  const padX = Math.max(150, w * 0.21);
  const sepX = Math.max(120, (w / 2) - padX);
  const boxW = Math.min(360, Math.max(196, w * 0.30));
  const boxH = Math.min(126, Math.max(92, h * 0.25));

  // Slide medallions together edge-to-edge when fusing into a metaphor (clear room for = badge)
  const curSep = lerp(sepX, boxW * 0.56, EASE_EDITORIAL(fuse));
  const lx = w / 2 - curSep;
  const rx = w / 2 + curSep;

  const archOpacity = clamp((bridge - fuse * 1.15), 0, 1);
  const archTopY = Math.max(caption ? 105 : 70, cy - boxH * 1.65);
  const p0x = lx + boxW * 0.14;
  const p2x = rx - boxW * 0.14;
  const pBaseY = cy - boxH * 0.52;
  const ctrlX = w / 2;
  const ctrlY = archTopY - Math.max(55, (pBaseY - archTopY) * 0.62);

  // Sample quadratic bezier for live draw progression
  const segs = 28;
  const maxSeg = Math.max(1, Math.round(segs * EASE_EDITORIAL(bridge)));
  const pts = [];
  for (let i = 0; i <= maxSeg; i++) {
    const u = i / segs;
    const inv = 1 - u;
    const x = inv * inv * p0x + 2 * inv * u * ctrlX + u * u * p2x;
    const y = inv * inv * pBaseY + 2 * inv * u * ctrlY + u * u * pBaseY;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const archPath = pts.join(' ');
  const keyX = w / 2;
  const keyY = 0.25 * pBaseY + 0.5 * ctrlY + 0.25 * pBaseY;

  // Suspension cable anchors
  const cableFracs = [0.22, 0.36, 0.64, 0.78];
  const floatL = idle(t, 2.5, 0.8) * (1 - fuse);
  const floatR = idle(t, 2.5, 2.2) * (1 - fuse);
  const spotAlpha = EASE_EDITORIAL(fuse);
  const spotW = boxW * 1.62;
  const spotTopW = boxW * 0.36;
  const spotTopY = caption ? Math.max(92, h * 0.16) : Math.max(24, h * 0.08);

  return (
    <g>
      {caption && <T x={w / 2} y={48} size={42} weight={700} fill={theme.ink}>{caption}</T>}

      {/* Metaphor spotlight cone radiating down over fused pair */}
      {spotAlpha > 0.03 && (
        <g opacity={spotAlpha}>
          <polygon
            points={`${w / 2 - spotTopW},${spotTopY} ${w / 2 + spotTopW},${spotTopY} ${w / 2 + spotW},${cy + boxH * 0.68} ${w / 2 - spotW},${cy + boxH * 0.68}`}
            fill={theme.gold}
            opacity={0.14 + 0.03 * Math.sin(t * 2.8)}
          />
          <ellipse cx={w / 2} cy={cy + boxH * 0.64} rx={spotW * 0.92} ry={22} fill={theme.gold} opacity={0.16} />
          <line x1={w / 2 - spotTopW * 1.05} y1={spotTopY} x2={w / 2 + spotTopW * 1.05} y2={spotTopY} stroke={theme.gold} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}

      {/* Glowing simile arch bridge + suspension cables */}
      {archOpacity > 0.03 && (
        <g opacity={archOpacity}>
          {cableFracs.map((u, i) => {
            const inv = 1 - u;
            const cxu = inv * inv * p0x + 2 * inv * u * ctrlX + u * u * p2x;
            const cyu = inv * inv * pBaseY + 2 * inv * u * ctrlY + u * u * pBaseY;
            const vis = clamp((bridge - u * 0.55) / 0.35, 0, 1);
            return vis > 0.02 ? (
              <line key={`cb-${i}`} x1={cxu} y1={cyu} x2={cxu} y2={lerp(cyu, pBaseY + 2, vis)} stroke={theme.gold} strokeWidth={3.5} strokeDasharray="6 6" opacity={0.65} />
            ) : null;
          })}
          <path d={archPath} fill="none" stroke={theme.gold} strokeWidth={8} strokeLinecap="round" />
          {/* Keystone LIKE / AS badge */}
          {bridge > 0.42 && (() => {
            const kp = popIn(clamp((bridge - 0.42) / 0.36, 0, 1));
            const bw = Math.max(126, bridgeWord.length * 30 + 44);
            return (
              <g transform={`translate(${keyX} ${keyY + idle(t, 2, 1.4)}) scale(${kp})`}>
                <rect x={-bw / 2} y={-34} width={bw} height={68} rx={34} fill={theme.gold} stroke={theme.surface} strokeWidth={5} />
                <T x={0} y={13} size={42} weight={800} fill={theme.surface} font={FONTS.display}>
                  {bridgeWord}
                </T>
              </g>
            );
          })()}
        </g>
      )}

      {/* Subtle dotted bridge-missing check badges (for worked step test) */}
      {scan > 0.04 && (
        <g opacity={scan} transform={`translate(${w / 2} ${Math.max(92, cy - boxH * 1.48)})`}>
          {['LIKE', 'AS'].map((wd, idx) => {
            const ox = idx === 0 ? -112 : 112;
            const bw = 152;
            return (
              <g key={wd} transform={`translate(${ox} 0)`}>
                <rect x={-bw / 2} y={-32} width={bw} height={64} rx={14} fill={theme.surface} stroke={theme.rose} strokeWidth={4} strokeDasharray="8 6" />
                <T x={0} y={13} size={38} weight={700} fill={theme.rose} font={FONTS.sans}>{wd}?</T>
                <line x1={-54} y1={-22} x2={54} y2={22} stroke={theme.rose} strokeWidth={6} strokeLinecap="round" />
                <line x1={54} y1={-22} x2={-54} y2={22} stroke={theme.rose} strokeWidth={6} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      )}

      {/* Left cobalt medallion */}
      {show > 0.02 && (
        <g transform={`translate(${lx} ${cy + floatL}) scale(${popIn(show)})`}>
          <rect x={-boxW / 2} y={-boxH / 2} width={boxW} height={boxH} rx={24} fill={theme.surface} stroke={theme.teal} strokeWidth={fuse > 0.6 ? 7 : 5} />
          <T x={0} y={14} size={Math.min(44, Math.max(36, Math.round(boxW / Math.max(4.5, leftText.length * 0.68))))} weight={800} fill={theme.teal} font={FONTS.display}>
            {leftText}
          </T>
        </g>
      )}

      {/* Right terracotta medallion */}
      {show > 0.02 && (
        <g transform={`translate(${rx} ${cy + floatR}) scale(${popIn(clamp((show - 0.14) / 0.86, 0, 1))})`}>
          <rect x={-boxW / 2} y={-boxH / 2} width={boxW} height={boxH} rx={24} fill={theme.surface} stroke={theme.gold} strokeWidth={fuse > 0.6 ? 7 : 5} />
          <T x={0} y={14} size={Math.min(44, Math.max(36, Math.round(boxW / Math.max(4.5, rightText.length * 0.68))))} weight={800} fill={theme.goldText} font={FONTS.display}>
            {rightText}
          </T>
        </g>
      )}

      {/* Center equals/spark lock when fully fused */}
      {fuse > 0.7 && (
        <g transform={`translate(${w / 2} ${cy}) scale(${popIn(clamp((fuse - 0.7) / 0.3, 0, 1))})`}>
          <circle r={28} fill={theme.gold} stroke={theme.surface} strokeWidth={4} />
          <T x={0} y={13} size={40} weight={900} fill={theme.surface} font={FONTS.display}>=</T>
        </g>
      )}
    </g>
  );
}


// ---------- layoutmorph: labelled rectangles that fly between two layouts (tile heap -> area rectangle, L-shape -> rectangle, strips -> square) ----------
const FILLS = {
  gold: () => [theme.goldFill, theme.gold],
  teal: () => [theme.tealFill, theme.teal],
  ink: () => [theme.surface2, theme.ink],
  rose: () => ['#F6D5D0', theme.rose],
  green: () => ['#D3EBDD', theme.green],
};
function LayoutMorph({ s, a, w, h, t }) {
  const pieces = Array.isArray(a.pieces) ? a.pieces : [];
  const dimsList = Array.isArray(a.dims) ? a.dims : [];
  const m = clamp(s.m ?? 0, 0, 1);
  const shown = Math.round(s.show ?? pieces.length);
  const hl = Math.round(s.hl ?? -1);
  const dimA = clamp(s.dims ?? 0, 0, 1);
  const caption = s.label ?? a.label;
  const pop = clamp(s.pop ?? 1, 0, 1);
  const cut = clamp(s.cut ?? 0, 0, 1);
  const minus = clamp(s.minus ?? 0, 0, 1);
  const dimsMinusList = Array.isArray(a.dimsMinus) ? a.dimsMinus : [];

  // bounding box over both layouts and the dimension rulers, so nothing leaves the frame in either state
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  for (const p of pieces) for (const L of [p.a, p.b]) if (L) { grow(L.x, L.y); grow(L.x + L.w, L.y + L.h); }
  if (!isFinite(x0)) { x0 = 0; y0 = 0; x1 = 1; y1 = 1; }
  const topPad = caption ? 96 : 42;
  const sidePad = w < 900 ? 110 : 150, botPad = h < 520 ? 78 : 120;
  const unit = Math.max(20, Math.min((w - sidePad * 2) / Math.max(0.1, x1 - x0), (h - topPad - botPad) / Math.max(0.1, y1 - y0)));
  const ox = (w - (x1 - x0) * unit) / 2 - x0 * unit;
  const oy = topPad + (h - topPad - botPad - (y1 - y0) * unit) / 2 - y0 * unit;
  const me = EASE_EDITORIAL(m);
  const arc = Math.sin(Math.PI * m) * 18;

  const rect = (p, i) => {
    const A = p.a ?? p.b, B = p.b ?? p.a;
    const turn = (p.quarterTurn === 1 || p.quarterTurn === -1) && A.w === B.h && A.h === B.w ? p.quarterTurn * 90 * me : 0;
    const rigid = turn !== 0;
    const ww = rigid ? A.w : lerp(A.w, B.w, me), hh = rigid ? A.h : lerp(A.h, B.h, me);
    const x = lerp(A.x + A.w / 2, B.x + B.w / 2, me) - ww / 2;
    const y = lerp(A.y + A.h / 2, B.y + B.h / 2, me) - hh / 2;
    const vis = i < shown ? 1 : 0;
    const k = vis ? popIn(clamp((shown - i) * 0.9 * pop + (pop >= 1 ? 1 : 0))) : 0;
    const rmFade = p.remove ? clamp(1 - cut) : 1;
    const rmLift = p.remove ? -EASE_EDITORIAL(cut) * 46 : 0;
    const rmShiftX = p.remove ? EASE_EDITORIAL(cut) * 38 : 0;
    const minPeel = p.fadeOnMinus ? clamp(1 - minus * 0.88) : 1;
    const minColor = p.fadeOnMinus && minus > 0.15 ? 'rose' : p.color;
    const minShift = p.fadeOnMinus ? EASE_EDITORIAL(minus) * (p.minusDx ?? 0) : 0;
    const minShiftY = p.fadeOnMinus ? EASE_EDITORIAL(minus) * (p.minusDy ?? 0) : 0;
    const displayLabel = minus > 0.5 && p.negLabel != null ? p.negLabel : p.label;
    const op = k * rmFade * minPeel;
    if (op <= 0.01) return null;
    const [fill, stroke] = (FILLS[minColor] ?? FILLS.teal)();
    const px = ox + x * unit + rmShiftX + minShift, py = oy + y * unit - arc * (i % 2 ? 1 : -1) + rmLift + minShiftY;
    const pw = Math.max(2, ww * unit - 6), ph = Math.max(2, hh * unit - 6);
    const lit = i === hl;
    const size = Math.max(36, Math.min(64, Math.min(pw, ph) * 0.46));
    const fits = Math.min(pw, ph) >= 44 || (String(displayLabel ?? '').length <= 2 && Math.min(pw, ph) >= 38);
    const dash = p.remove && cut > 0.05 ? '10 8' : p.fadeOnMinus && minus > 0.15 ? '10 7' : undefined;
    return (
      <g key={i} opacity={op} transform={`translate(${px + 3 + pw / 2},${py + 3 + ph / 2}) scale(${(0.82 + 0.18 * k) * (p.remove ? 1 - 0.1 * cut : 1)}) rotate(${turn + (p.remove ? cut * 10 : 0)}) translate(${-(px + 3 + pw / 2)},${-(py + 3 + ph / 2)})`}>
        <rect x={px + 3} y={py + 3} width={pw} height={ph} rx={8} fill={fill} stroke={stroke} strokeWidth={lit ? 8 : SW} strokeDasharray={dash} />
        {fits && displayLabel != null && <T x={px + 3 + pw / 2} y={py + 3 + ph / 2 + size * 0.34} size={size} weight={700} fill={theme.ink} role="label">{displayLabel}</T>}
      </g>
    );
  };

  const ruler = (d, i) => {
    const [ax, ay] = d.from, [bx, by] = d.to;
    const X1 = ox + ax * unit, Y1 = oy + ay * unit, X2 = ox + bx * unit, Y2 = oy + by * unit;
    const horiz = Math.abs(Y2 - Y1) < Math.abs(X2 - X1);
    const off = d.side === 'bottom' ? 52 : d.side === 'right' ? 52 : -52;
    const lx1 = horiz ? X1 : X1 + off, ly1 = horiz ? Y1 + off : Y1;
    const lx2 = horiz ? X2 : X2 + off, ly2 = horiz ? Y2 + off : Y2;
    const cx = (lx1 + lx2) / 2, cy = (ly1 + ly2) / 2;
    const [, stroke] = (FILLS[d.color] ?? FILLS.ink)();
    return (
      <g key={`d${i}`} opacity={dimA}>
        <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke={stroke} strokeWidth={SW} strokeLinecap="round" />
        <line x1={horiz ? lx1 : lx1 - 12} y1={horiz ? ly1 - 12 : ly1} x2={horiz ? lx1 : lx1 + 12} y2={horiz ? ly1 + 12 : ly1} stroke={stroke} strokeWidth={SW} strokeLinecap="round" />
        <line x1={horiz ? lx2 : lx2 - 12} y1={horiz ? ly2 - 12 : ly2} x2={horiz ? lx2 : lx2 + 12} y2={horiz ? ly2 + 12 : ly2} stroke={stroke} strokeWidth={SW} strokeLinecap="round" />
        <T x={horiz ? cx : cx + (off < 0 ? -18 : 18)} y={horiz ? cy + (off < 0 ? -18 : 54) : cy + 14} size={44} weight={700} fill={stroke === theme.ink ? theme.ink : stroke} anchor={horiz ? 'middle' : off < 0 ? 'end' : 'start'} halo>{d.text}</T>
      </g>
    );
  };

  return (
    <g>
      {caption && <T x={w / 2} y={48} size={42} weight={700} fill={theme.ink}>{caption}</T>}
      {pieces.map(rect)}
      {dimsList.map((d, i) => (
        <g key={`dp${i}`} opacity={dimsMinusList.length ? clamp(1 - minus * 1.4) : 1}>{ruler(d, i)}</g>
      ))}
      {dimsMinusList.map((d, i) => (
        <g key={`dm${i}`} opacity={clamp((minus - 0.3) * 1.6)}>{ruler(d, `m${i}`)}</g>
      ))}
    </g>
  );
}


// ---------- bags: canvas bags tip over and spill equal groups of oranges (multiplication as repeated groups) ----------
function Bags({ s, a, w, h, t }) {
  const groups = Math.max(1, Math.min(6, Math.round(a.groups ?? 3)));
  const per = Math.max(1, Math.min(8, Math.round(a.per ?? 4)));
  const show = s.show ?? groups;
  const spill = clamp(s.spill ?? 0);
  const tag = clamp(s.tag ?? 0);
  const hl = Math.round(s.hl ?? -1);
  const slot = w / groups;
  const colsN = Math.min(2, per), rowsN = Math.ceil(per / colsN);
  const maxBh = h * 0.34;
  const bw = Math.min(slot * 0.58, 210, maxBh / 0.84), bh = bw * 0.84;
  const r = Math.min(bw * 0.16, (h * 0.36) / (rowsN * 2.5 + 0.5), 28);
  const bagY = h * 0.08;
  return (
    <g>
      {Array.from({ length: groups }, (_, i) => {
        const cx = slot * (i + 0.5);
        const u = popIn(clamp(show - i));
        if (u <= 0.01) return null;
        const sp = clamp(spill * (1 + 0.28 * (groups - 1)) - i * 0.28);
        const tip = Math.sin(Math.PI * clamp(sp * 1.15)) * 16 * (i % 2 ? -1 : 1);
        const lit = i === hl;
        return (
          <g key={`bag${i}`}>
            <g transform={`translate(${cx} ${bagY + bh * 0.5}) rotate(${tip}) scale(${u} ${u * (1 - 0.05 * Math.sin(Math.PI * clamp(sp * 2)))}) translate(${-cx} ${-(bagY + bh * 0.5)})`}>
              <path d={`M${cx - bw * 0.3} ${bagY + 4} Q${cx} ${bagY - bh * 0.34} ${cx + bw * 0.3} ${bagY + 4}`} fill="none" stroke={theme.ink} strokeWidth={SW} strokeLinecap="round" />
              <path d={`M${cx - bw * 0.36} ${bagY} L${cx + bw * 0.36} ${bagY} L${cx + bw * 0.5} ${bagY + bh} Q${cx} ${bagY + bh * 1.07} ${cx - bw * 0.5} ${bagY + bh} Z`} fill={lit ? theme.goldFill : theme.surface2} stroke={lit ? theme.gold : theme.ink} strokeWidth={lit ? SW + 1 : SW} strokeLinejoin="round" />
              <path d={`M${cx - bw * 0.3} ${bagY + bh * 0.26} L${cx + bw * 0.3} ${bagY + bh * 0.26}`} stroke={theme.shadowInk} strokeWidth={SW} strokeLinecap="round" />
            </g>
            {Array.from({ length: per }, (_, j) => {
              const k = clamp(sp * (per + 1.4) - j * 0.9);
              if (k <= 0.01) return null;
              const c = j % colsN, rw = Math.floor(j / colsN);
              const tx = cx + (c - (colsN - 1) / 2) * r * 2.35;
              const ty = bagY + bh + 24 + r + rw * r * 2.25;
              const ex = popIn(k);
              const x = lerp(cx + (j % 2 ? 10 : -10), tx, ex);
              const y = lerp(bagY + bh * 0.9, ty, ex) - Math.sin(Math.PI * Math.min(1, k)) * 26;
              return (
                <g key={j} transform={`translate(${x} ${y}) rotate(${(1 - ex) * 140})`}>
                  <circle r={r} fill={theme.goldFill} stroke={theme.gold} strokeWidth={SW} />
                  <path d={`M0 ${-r} q${r * 0.5} ${-r * 0.55} ${r * 0.8} ${-r * 0.3}`} fill="none" stroke={theme.green} strokeWidth={SW} strokeLinecap="round" />
                </g>
              );
            })}
            {tag > 0.02 && (
              <g opacity={tag} transform={`translate(0 ${(1 - tag) * 12})`}>
                <T x={cx} y={Math.min(h - 14, bagY + bh + 28 + rowsN * r * 2.35 + 38)} size={42} weight={700} fill={theme.goldText} font={FONTS.display}>{a.tag ?? String(per)}</T>
              </g>
            )}
          </g>
        );
      })}
      {a.label && <T x={w / 2} y={h - 10} size={42} weight={600} fill={theme.muted}>{a.label}</T>}
    </g>
  );
}


// ---------- rewind: matte vinyl disc spinning backwards behind arcing reversed equation tiles ----------
function Rewind({ s, a, w, h, t }) {
  const tiles = Array.isArray(a.tiles) && a.tiles.length ? a.tiles : ['3', '×', '4', '=', '12'];
  const order = Array.isArray(a.swap) && a.swap.length === tiles.length ? a.swap : tiles.map((_, i) => tiles.length - 1 - i);
  const show = s.show ?? tiles.length;
  const rev = clamp(s.swap ?? 0, 0, 1);
  const spin = s.spin ?? (-rev * 300);
  const mark = s.mark;
  const cx = w / 2, cy = h * 0.50;
  const discR = Math.min(w * 0.28, h * 0.44);
  const n = tiles.length;
  const tileW = Math.min(138, (w * 0.80) / n - 14);
  const tileH = Math.min(118, h * 0.36);
  const gap = 18;
  const totalW = n * tileW + (n - 1) * gap;
  const x0 = cx - totalW / 2;
  const re = EASE_EDITORIAL(rev);
  return (
    <g>
      {/* Matte vinyl disc spinning backwards */}
      <g transform={`translate(${cx} ${cy}) rotate(${spin})`}>
        <circle r={discR} fill={theme.ink} opacity={0.11} />
        <circle r={discR * 0.96} fill="#252320" stroke={theme.ink} strokeWidth={SW} />
        {[0.84, 0.72, 0.60, 0.48].map((f, i) => (
          <circle key={i} r={discR * f} fill="none" stroke="#3D3A36" strokeWidth={3} strokeDasharray={i % 2 ? '36 14' : '52 12'} />
        ))}
        {/* Subtle vinyl light wedge */}
        <path d={`M0 0 L${discR * 0.9} ${-discR * 0.28} A${discR * 0.94} ${discR * 0.94} 0 0 0 ${discR * 0.3} ${-discR * 0.89} Z`} fill={theme.navy} opacity={0.12} />
        {/* Terracotta center label */}
        <circle r={discR * 0.31} fill={theme.gold} stroke={theme.navy} strokeWidth={3} />
        <circle r={discR * 0.14} fill={theme.navy} stroke={theme.ink} strokeWidth={3} />
        <rect x={-discR * 0.04} y={-discR * 0.27} width={discR * 0.08} height={discR * 0.10} rx={3} fill={theme.navy} opacity={0.8} />
      </g>
      {/* Counter-clockwise rewind ring arrow */}
      <g opacity={0.75 + 0.25 * Math.sin(rev * Math.PI)}>
        <path
          d={`M${cx - discR * 0.98} ${cy - discR * 0.50} A${discR * 1.11} ${discR * 1.11} 0 0 1 ${cx + discR * 0.88} ${cy - discR * 0.67}`}
          fill="none"
          stroke={theme.gold}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d={`M${cx - discR * 0.98} ${cy - discR * 0.50} l-16 -24 M${cx - discR * 0.98} ${cy - discR * 0.50} l25 -9`}
          fill="none"
          stroke={theme.gold}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <T x={cx + discR * 1.12} y={cy - discR * 0.42} size={36} weight={700} fill={theme.goldText} anchor="start" halo>REWIND</T>
      </g>
      {/* Reversing equation tiles arcing cleanly over the disc */}
      {tiles.map((lbl, i) => {
        const u = popIn(clamp(show - i));
        if (u <= 0.01) return null;
        const targetIdx = order[i];
        const sx = x0 + i * (tileW + gap) + tileW / 2;
        const tx = x0 + targetIdx * (tileW + gap) + tileW / 2;
        const x = lerp(sx, tx, re);
        const lift = Math.sin(Math.PI * rev) * (i % 2 === 0 ? -48 : 48);
        const y = cy + lift;
        const isNum = /^\d+$/.test(String(lbl));
        const fill = mark === 'ok' ? theme.tealFill : isNum ? theme.navy : theme.goldFill;
        const stroke = mark === 'ok' ? theme.teal : isNum ? theme.ink : theme.gold;
        return (
          <g key={i} opacity={u} transform={`translate(${x} ${y}) scale(${0.86 + 0.14 * u})`}>
            <rect x={-tileW / 2 + 4} y={-tileH / 2 + 7} width={tileW} height={tileH} rx={16} fill={theme.shadowInk} opacity={0.35} />
            <rect x={-tileW / 2} y={-tileH / 2} width={tileW} height={tileH} rx={16} fill={fill} stroke={stroke} strokeWidth={5} />
            <T x={0} y={20} size={Math.min(58, tileH * 0.56)} weight={700} fill={theme.ink} font={FONTS.display}>{lbl}</T>
          </g>
        );
      })}
      {a.label && <T x={cx} y={h - 14} size={36} weight={600} fill={theme.muted}>{a.label}</T>}
    </g>
  );
}

// ---------- liketerms: expression anatomy (3x + 5) + apple-shaped like-term merge + unlike repel ----------
function LikeTerms({ s, a, w, h, t }) {
  const hl = Math.round(s.hl ?? -1);
  const roles = clamp(s.roles ?? 0, 0, 1);
  const merge = clamp(s.merge ?? 0, 0, 1);
  const repel = clamp(s.repel ?? 0, 0, 1);
  const me = EASE_EDITORIAL(merge);
  const rp = EASE_EDITORIAL(repel);
  // Top row: 3x + 5 anatomy cards
  const topY = h * 0.14;
  const parts = [
    { txt: '3', role: 'coeff.', color: theme.gold, fill: theme.goldFill, dx: -210 },
    { txt: 'x', role: 'variable', color: theme.teal, fill: theme.tealFill, dx: -44 },
    { txt: '+', role: '', color: theme.muted, fill: theme.navy, dx: 74, op: true },
    { txt: '5', role: 'constant', color: theme.ink, fill: theme.surface2, dx: 196 },
  ];
  const drawApple = (cx, cy, r, fill, stroke, lbl) => (
    <g transform={`translate(${cx} ${cy})`}>
      <path d={`M0 ${-r * 0.85} C${r * 0.12} ${-r * 1.32}, ${r * 0.35} ${-r * 1.34}, ${r * 0.42} ${-r * 1.15}`} fill="none" stroke={theme.ink} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${r * 0.06} ${-r * 1.05} Q${r * 0.56} ${-r * 1.34} ${r * 0.68} ${-r * 0.82} Q${r * 0.25} ${-r * 0.72} ${r * 0.06} ${-r * 1.05} Z`} fill={theme.green} stroke={theme.ink} strokeWidth={3} />
      <path
        d={`M0 ${-r * 0.72} C${r * 0.52} ${-r * 1.08}, ${r * 1.05} ${-r * 0.44}, ${r * 0.94} ${r * 0.22} C${r * 0.84} ${r * 0.86}, ${r * 0.34} ${r * 1.04}, 0 ${r * 0.82} C${-r * 0.34} ${r * 1.04}, ${-r * 0.84} ${r * 0.86}, ${-r * 0.94} ${r * 0.22} C${-r * 1.05} ${-r * 0.44}, ${-r * 0.52} ${-r * 1.08}, 0 ${-r * 0.72} Z`}
        fill={fill} stroke={stroke} strokeWidth={5}
      />
      <T x={0} y={14} size={40} weight={700} fill={theme.ink} font={FONTS.display}>{lbl}</T>
    </g>
  );
  const drawPear = (cx, cy, r, fill, stroke, lbl) => (
    <g transform={`translate(${cx} ${cy})`}>
      <path d={`M0 ${-r * 1.0} L${r * 0.14} ${-r * 1.36}`} fill="none" stroke={theme.ink} strokeWidth={4} strokeLinecap="round" />
      <path
        d={`M0 ${-r * 1.0} C${r * 0.36} ${-r * 0.96}, ${r * 0.46} ${-r * 0.40}, ${r * 0.78} ${r * 0.06} C${r * 1.02} ${r * 0.46}, ${r * 0.74} ${r * 0.98}, 0 ${r * 0.98} C${-r * 0.74} ${r * 0.98}, ${-r * 1.02} ${r * 0.46}, ${-r * 0.78} ${r * 0.06} C${-r * 0.46} ${-r * 0.40}, ${-r * 0.36} ${-r * 0.96}, 0 ${-r * 1.0} Z`}
        fill={fill} stroke={stroke} strokeWidth={5}
      />
      <T x={0} y={24} size={40} weight={700} fill={theme.ink} font={FONTS.display}>{lbl}</T>
    </g>
  );
  // Left arena: 2x + 3x -> 5x (like terms merge)
  const lcx = w * 0.28, arenaY = h * 0.72;
  const r2 = Math.min(46, w * 0.040);
  const sepMerge = lerp(r2 * 1.65, 0, me);
  const bounceMerge = 1 + Math.sin(Math.PI * merge) * 0.12;
  // Right arena: 2x vs 3y (unlike terms bounce apart)
  const rcx = w * 0.72;
  const bounceRepel = Math.sin(Math.PI * Math.min(1, rp * 1.4));
  const sepRepel = r2 * (1.28 + 0.72 * rp - 0.38 * bounceRepel);
  return (
    <g>
      {/* Anatomy bar */}
      {parts.map((p, i) => {
        const cx = w / 2 + p.dx * Math.min(1.18, w / 920);
        const lit = i === hl || (i === 3 && hl === 3);
        const bw = p.op ? 60 : 108;
        return (
          <g key={i} transform={`translate(${cx} ${topY}) scale(${lit ? 1.09 : 1})`}>
            {!p.op && <rect x={-bw / 2} y={-50} width={bw} height={100} rx={16} fill={p.fill} stroke={lit ? p.color : theme.ink} strokeWidth={lit ? 6 : SW} />}
            <T x={0} y={19} size={58} weight={700} fill={p.op ? theme.muted : theme.ink} font={FONTS.display}>{p.txt}</T>
            {p.role && (
              <g opacity={Math.max(0.28, roles) * (lit ? 1 : 0.85)}>
                <line x1={0} y1={48} x2={0} y2={66} stroke={p.color} strokeWidth={4} strokeLinecap="round" />
                <T x={0} y={98} size={36} weight={700} fill={p.color === theme.gold ? theme.goldText : p.color}>{p.role}</T>
              </g>
            )}
          </g>
        );
      })}
      {/* Soft divider between merge and repel */}
      <line x1={w / 2} y1={h * 0.45} x2={w / 2} y2={h * 0.90} stroke={theme.line} strokeWidth={3} strokeDasharray="8 10" opacity={Math.max(merge, repel, 0.25)} />
      {/* Left: Like terms merge */}
      <g opacity={clamp(0.35 + merge * 0.95)}>
        {merge < 0.72 ? (
          <>
            {drawApple(lcx - sepMerge, arenaY, r2, theme.goldFill, theme.gold, '2x')}
            {merge < 0.35 && <T x={lcx} y={arenaY + 14} size={46} weight={700} fill={theme.ink}>+</T>}
            {drawApple(lcx + sepMerge, arenaY, r2, theme.goldFill, theme.gold, '3x')}
          </>
        ) : (
          <g transform={`translate(${lcx} ${arenaY}) scale(${bounceMerge})`}>
            {drawApple(0, 0, r2 * 1.18, theme.goldFill, theme.gold, '5x')}
          </g>
        )}
        <T x={lcx} y={arenaY + r2 * 1.85} size={36} weight={700} fill={theme.green}>Like terms merge</T>
      </g>
      {/* Right: Unlike terms repel */}
      <g opacity={clamp(0.35 + repel * 0.95)}>
        {drawApple(rcx - sepRepel, arenaY, r2, theme.goldFill, theme.gold, '2x')}
        {drawPear(rcx + sepRepel, arenaY, r2, theme.tealFill, theme.teal, '3y')}
        {repel > 0.25 && (
          <g opacity={clamp((repel - 0.2) * 1.5)} transform={`translate(${rcx} ${arenaY}) scale(${popIn(clamp((repel - 0.2) * 1.6))})`}>
            <circle r={30} fill={theme.navy} stroke={theme.rose} strokeWidth={5} />
            <path d="M-13 -13 L13 13 M13 -13 L-13 13" stroke={theme.rose} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
        <T x={rcx} y={arenaY + r2 * 1.85} size={36} weight={700} fill={theme.rose}>Unlike repel</T>
      </g>
    </g>
  );
}

// ---------- giftwrap: ribbon wraps & unties around area parcels (B008) or a vertical gift box (T001) ----------
function GiftWrap({ s, a, w, h, t }) {
  const wrap = clamp(s.wrap ?? 0, 0, 1);
  const we = EASE_EDITORIAL(wrap);
  const variant = a.variant === 'box' ? 'box' : 'area';
  const cx = w / 2, cy = h * 0.52;
  const drawBow = (bx, by, scale, op) => {
    const k = Math.max(0.45, scale);
    const sw = Math.max(4, Math.ceil(4 / k));
    return (
      <g opacity={op} transform={`translate(${bx} ${by}) scale(${scale})`}>
        <path d="M0 0 C-30 -44, -84 -32, -74 0 C-66 26, -24 14, 0 0 Z" fill={theme.gold} stroke={theme.ink} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M0 0 C30 -44, 84 -32, 74 0 C66 26, 24 14, 0 0 Z" fill={theme.gold} stroke={theme.ink} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M-8 6 L-34 44 L-12 36 L-2 10 Z" fill={theme.goldFillDark} stroke={theme.ink} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M8 6 L34 44 L12 36 L2 10 Z" fill={theme.goldFillDark} stroke={theme.ink} strokeWidth={sw} strokeLinejoin="round" />
        <circle r={13} fill={theme.goldFill} stroke={theme.ink} strokeWidth={sw} />
      </g>
    );
  };
  if (variant === 'box') {
    const bw = Math.min(w * 0.54, 420);
    const bh = Math.min(h * 0.48, 300);
    const bx = cx - bw / 2, by = h * 0.42;
    const lidLift = (1 - we) * 76;
    const lidRot = (1 - we) * -10;
    const ribOp = clamp(we * 1.15);
    const termLift = (1 - we) * 58;
    const terms = Array.isArray(a.terms) ? a.terms : ['x²', '5x', '6'];
    return (
      <g>

        {/* Parcel body */}
        <rect x={bx + 8} y={by + 10} width={bw} height={bh} rx={18} fill={theme.shadowInk} opacity={0.3} />
        <rect x={bx} y={by} width={bw} height={bh} rx={18} fill={theme.tealFill} stroke={theme.teal} strokeWidth={5} />
        {/* Vertical silk ribbon */}
        <rect x={cx - 20} y={by} width={40} height={bh} fill={theme.gold} stroke={theme.ink} strokeWidth={3} opacity={0.28 + 0.72 * ribOp} />
        {/* Horizontal silk ribbon */}
        <rect x={bx} y={by + bh * 0.44} width={bw} height={34} fill={theme.gold} stroke={theme.ink} strokeWidth={3} opacity={ribOp} />
        {/* Box lid lifting on expand */}
        <g transform={`translate(${cx} ${by - lidLift}) rotate(${lidRot}) translate(${-cx} ${-by})`}>
          <rect x={bx - 16} y={by - 32} width={bw + 32} height={54} rx={12} fill={theme.goldFill} stroke={theme.ink} strokeWidth={5} />
          <rect x={cx - 20} y={by - 32} width={40} height={54} fill={theme.gold} stroke={theme.ink} strokeWidth={3} opacity={0.28 + 0.72 * ribOp} />
          {drawBow(cx, by - 36, 0.7 + 0.35 * we, 0.25 + 0.75 * ribOp)}
        </g>
        {/* Peeking terms rising boldly in front of the lifted lid */}
        <g opacity={clamp((1 - we) * 1.55)}>
          {terms.map((lbl, i) => {
            const tx = cx + (i - (terms.length - 1) / 2) * (bw * 0.35);
            const ty = by - 22 - (1 - we) * 112 - (i === 1 ? 18 : 0);
            return (
              <g key={i} transform={`translate(${tx} ${ty})`}>
                <rect x={-52} y={-36} width={104} height={72} rx={12} fill={i === 0 ? theme.goldFill : theme.tealFill} stroke={i === 0 ? theme.gold : theme.teal} strokeWidth={4} />
                <T x={0} y={14} size={40} weight={700} fill={theme.ink} font={FONTS.display}>{lbl}</T>
              </g>
            );
          })}
        </g>
        <T x={cx} y={by + bh + 54} size={38} weight={700} fill={we > 0.5 ? theme.teal : theme.goldText}>
          {we > 0.5 ? 'Factorize = wrap it up' : 'Expand = unwrap the gift'}
        </T>
      </g>
    );
  }
  // area variant (B008): 2x and 6 parcels slide together and tie with a silk ribbon + bow + brackets
  const leftW = Math.min(w * 0.33, 300);
  const rightW = Math.min(w * 0.23, 210);
  const ph = Math.min(h * 0.44, 195);
  const sep = (1 - we) * 76;
  const totalW = leftW + rightW;
  const lx = cx - totalW / 2 - sep / 2;
  const rx = lx + leftW + sep;
  const py = cy - ph / 2 + 8;
  return (
    <g>
      {/* Top dimension label when wrapped */}
      <g opacity={clamp((we - 0.3) * 1.5)}>
        <line x1={lx} y1={py - 44} x2={rx + rightW} y2={py - 44} stroke={theme.ink} strokeWidth={SW} strokeLinecap="round" />
        <line x1={lx} y1={py - 56} x2={lx} y2={py - 32} stroke={theme.ink} strokeWidth={SW} />
        <line x1={rx + rightW} y1={py - 56} x2={rx + rightW} y2={py - 32} stroke={theme.ink} strokeWidth={SW} />
        <T x={cx} y={py - 58} size={42} weight={700} fill={theme.ink} halo>x + 3</T>
      </g>
      {/* Right side height label cleanly outside the bracket */}
      <g opacity={clamp((we - 0.3) * 1.5)}>
        <T x={rx + rightW + 66} y={py + ph / 2 + 15} size={46} weight={700} fill={theme.goldText} anchor="start">2</T>
      </g>
      {/* Two parcels with silk ribbon band softly behind crisp labels */}
      <rect x={lx} y={py} width={leftW} height={ph} rx={14} fill={theme.tealFill} stroke={theme.teal} strokeWidth={5} />
      <rect x={rx} y={py} width={rightW} height={ph} rx={14} fill={theme.goldFill} stroke={theme.gold} strokeWidth={5} />
      <g opacity={we}>
        <rect x={lx - 6} y={py + ph / 2 - 12} width={(rx + rightW - lx) + 12} height={24} rx={6} fill={theme.gold} opacity={0.28} />
      </g>
      <T x={lx + leftW / 2} y={py + ph / 2 + 19} size={54} weight={700} fill={theme.ink} font={FONTS.display} halo>2x</T>
      <T x={rx + rightW / 2} y={py + ph / 2 + 19} size={54} weight={700} fill={theme.ink} font={FONTS.display} halo>6</T>
      {/* Silk ribbon border wrapping both into a single bracketed parcel */}
      <g opacity={we}>
        <rect x={lx - 10} y={py - 10} width={(rx + rightW - lx) + 20} height={ph + 20} rx={20} fill="none" stroke={theme.gold} strokeWidth={7} strokeDasharray={we < 0.9 ? '18 8' : undefined} />
        {/* Crisp decorative wrapping brackets */}
        <path d={`M${lx - 26} ${py - 8} Q${lx - 58} ${py + ph / 2} ${lx - 26} ${py + ph + 8}`} fill="none" stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${rx + rightW + 26} ${py - 8} Q${rx + rightW + 58} ${py + ph / 2} ${rx + rightW + 26} ${py + ph + 8}`} fill="none" stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
        {we > 0.12 && drawBow(cx, py - 12, 0.72 * we, we)}
      </g>
      {/* Unwrapped ribbon tails flying outward */}
      <g opacity={clamp((1 - we) * 1.1)}>
        <path d={`M${lx + leftW + 10} ${py + ph / 2} Q${cx} ${py + ph + 44} ${rx - 10} ${py + ph / 2}`} fill="none" stroke={theme.gold} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
      </g>
    </g>
  );
}

// ---------- tilesplit: middle-term scissor snip + group brackets + matching bracket glow (AC method B018) ----------
function TileSplit({ s, a, w, h, t }) {
  const snip = clamp(s.snip ?? 0, 0, 1);
  const group = clamp(s.group ?? 0, 0, 1);
  const factor = clamp(s.factor ?? 0, 0, 1);
  const sn = EASE_EDITORIAL(snip);
  const cx = w / 2;
  const tileY = h * 0.41;
  const th = Math.min(92, h * 0.28);
  const gap = lerp(12, 26, sn);
  const splitSep = sn * 34;
  const tw = Math.min(148, (w * 0.84) / 4.4);
  const xLeft = cx - tw * 1.65 - splitSep * 0.4;
  const xMidL = cx - tw * 0.56 - splitSep * 0.25;
  const xMidR = cx + tw * 0.42 + splitSep * 0.25;
  const xRight = cx + tw * 1.48 + splitSep * 0.4;
  const midCenter = (xMidL + xMidR) / 2;
  const bladeAngle = Math.sin(Math.PI * Math.min(1, snip * 1.5)) * 24;
  return (
    <g>
      {/* Small AC chip */}
      <g opacity={clamp(0.4 + sn)}>
        <rect x={cx - 148} y={4} width={296} height={46} rx={23} fill={theme.goldFill} stroke={theme.gold} strokeWidth={3} />
        <T x={cx} y={39} size={36} weight={700} fill={theme.goldText}>a·c = 2·3 = 6</T>
      </g>
      {/* Left tile 2x² */}
      <g transform={`translate(${xLeft} ${tileY})`}>
        <rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={14} fill={theme.surface2} stroke={theme.ink} strokeWidth={SW} />
        <T x={0} y={16} size={46} weight={700} fill={theme.ink} font={FONTS.display}>2x²</T>
      </g>
      {/* Middle tile: 7x before snip -> 6x and x after snip */}
      {snip < 0.28 ? (
        <g transform={`translate(${midCenter} ${tileY})`}>
          <rect x={-tw * 0.92} y={-th / 2} width={tw * 1.84} height={th} rx={14} fill={theme.goldFill} stroke={theme.gold} strokeWidth={5} />
          <T x={0} y={16} size={48} weight={700} fill={theme.ink} font={FONTS.display}>7x</T>
        </g>
      ) : (
        <>
          <g transform={`translate(${xMidL} ${tileY})`}>
            <rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={14} fill={theme.goldFill} stroke={theme.gold} strokeWidth={5} />
            <T x={0} y={16} size={46} weight={700} fill={theme.ink} font={FONTS.display}>6x</T>
          </g>
          <g transform={`translate(${xMidR} ${tileY})`}>
            <rect x={-tw * 0.44} y={-th / 2} width={tw * 0.88} height={th} rx={14} fill={theme.goldFill} stroke={theme.gold} strokeWidth={5} />
            <T x={0} y={16} size={46} weight={700} fill={theme.ink} font={FONTS.display}>x</T>
          </g>
        </>
      )}
      {/* Right tile 3 */}
      <g transform={`translate(${xRight} ${tileY})`}>
        <rect x={-tw * 0.44} y={-th / 2} width={tw * 0.88} height={th} rx={14} fill={theme.surface2} stroke={theme.ink} strokeWidth={SW} />
        <T x={0} y={16} size={46} weight={700} fill={theme.ink} font={FONTS.display}>3</T>
      </g>
      {/* Animated scissors snipping the middle term */}
      {snip > 0.04 && snip < 0.95 && (
        <g transform={`translate(${midCenter} ${tileY - th * 0.62})`} opacity={clamp(Math.sin(Math.PI * snip) * 1.4)}>
          <line x1={0} y1={0} x2={0} y2={th * 1.4} stroke={theme.rose} strokeWidth={4} strokeDasharray="8 6" />
          <g transform={`rotate(${bladeAngle})`}>
            <line x1={-34} y1={-32} x2={14} y2={16} stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
            <circle cx={-38} cy={-36} r={11} fill="none" stroke={theme.gold} strokeWidth={5} />
          </g>
          <g transform={`rotate(${-bladeAngle})`}>
            <line x1={34} y1={-32} x2={-14} y2={16} stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
            <circle cx={38} cy={-36} r={11} fill="none" stroke={theme.gold} strokeWidth={5} />
          </g>
        </g>
      )}
      {/* Under-brackets for grouping */}
      <g opacity={group}>
        <path d={`M${xLeft - tw * 0.46} ${tileY + th / 2 + 12} L${xLeft - tw * 0.46} ${tileY + th / 2 + 28} L${xMidL + tw * 0.46} ${tileY + th / 2 + 28} L${xMidL + tw * 0.46} ${tileY + th / 2 + 12}`} fill="none" stroke={theme.teal} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${xMidR - tw * 0.42} ${tileY + th / 2 + 12} L${xMidR - tw * 0.42} ${tileY + th / 2 + 28} L${xRight + tw * 0.42} ${tileY + th / 2 + 28} L${xRight + tw * 0.42} ${tileY + th / 2 + 12}`} fill="none" stroke={theme.teal} strokeWidth={5} strokeLinecap="round" />
      </g>
      {/* Matching identical (x + 3) glowing pills */}
      <g opacity={factor}>
        <rect x={(xLeft + xMidL) / 2 - 118} y={tileY + th / 2 + 44} width={236} height={58} rx={14} fill={theme.tealFill} stroke={theme.teal} strokeWidth={5} />
        <T x={(xLeft + xMidL) / 2} y={tileY + th / 2 + 86} size={40} weight={700} fill={theme.ink} font={FONTS.display}>2x(x + 3)</T>
        <rect x={(xMidR + xRight) / 2 - 118} y={tileY + th / 2 + 44} width={236} height={58} rx={14} fill={theme.tealFill} stroke={theme.teal} strokeWidth={5} />
        <T x={(xMidR + xRight) / 2} y={tileY + th / 2 + 86} size={40} weight={700} fill={theme.ink} font={FONTS.display}>1(x + 3)</T>
      </g>
    </g>
  );
}

// ---------- foilarcs: four curved pairwise multiplication arcs connecting (x + 2)(x + 3) -> x² + 5x + 6 ----------
function FoilArcs({ s, a, w, h, t }) {
  const arcsN = clamp(s.arcs ?? 0, 0, 4);
  const termsN = clamp(s.terms ?? 0, 0, 4);
  const merge = clamp(s.merge ?? 0, 0, 1);
  const me = EASE_EDITORIAL(merge);
  const cx = w / 2;
  const topY = h * 0.39;
  const leftLabels = ['(x', '+ 2)'];
  const rightLabels = ['(x', '+ 3)'];
  const span = Math.min(w * 0.19, 145);
  const xs = [cx - span * 1.42, cx - span * 0.48, cx + span * 0.48, cx + span * 1.42];
  const pairs = [
    { from: 0, to: 2, yOff: -86, color: theme.gold, lbl: 'x²' },
    { from: 0, to: 3, yOff: -128, color: theme.gold, lbl: '3x' },
    { from: 1, to: 2, yOff: 78, color: theme.teal, lbl: '2x' },
    { from: 1, to: 3, yOff: 118, color: theme.teal, lbl: '6' },
  ];
  const botY = h * 0.81;
  const outXs = [cx - span * 1.45, cx - span * 0.48, cx + span * 0.48, cx + span * 1.45];
  return (
    <g>
      {/* Top factor brackets */}
      {[...leftLabels, ...rightLabels].map((lbl, i) => (
        <g key={i} transform={`translate(${xs[i]} ${topY})`}>
          <T x={0} y={20} size={58} weight={700} fill={theme.ink} font={FONTS.display}>{lbl}</T>
        </g>
      ))}
      {/* Four curved pairwise arcs */}
      {pairs.map((p, i) => {
        const u = clamp(arcsN - i);
        if (u <= 0.01) return null;
        const x1 = xs[p.from], x2 = xs[p.to];
        const mx = (x1 + x2) / 2;
        const cyArc = topY + (p.yOff < 0 ? -36 : 36);
        const d = `M${x1} ${cyArc} Q${mx} ${topY + p.yOff} ${x2} ${cyArc}`;
        return (
          <g key={i} opacity={u}>
            <path d={d} fill="none" stroke={p.color} strokeWidth={5} strokeLinecap="round" strokeDasharray={u < 1 ? '400' : undefined} strokeDashoffset={u < 1 ? (1 - u) * 400 : 0} />
            <circle cx={x1} cy={cyArc} r={6} fill={p.color} />
            <circle cx={x2} cy={cyArc} r={6} fill={p.color} />
          </g>
        );
      })}
      {/* Resulting terms merging 3x + 2x into 5x */}
      {merge < 0.72 ? (
        pairs.map((p, i) => {
          const u = popIn(clamp(termsN - i));
          if (u <= 0.01) return null;
          const x = i === 1 ? lerp(outXs[1], cx, me) : i === 2 ? lerp(outXs[2], cx, me) : outXs[i];
          return (
            <g key={`o${i}`} opacity={u} transform={`translate(${x} ${botY}) scale(${0.86 + 0.14 * u})`}>
              <rect x={-52} y={-36} width={104} height={72} rx={14} fill={i === 1 || i === 2 ? theme.goldFill : theme.tealFill} stroke={i === 1 || i === 2 ? theme.gold : theme.teal} strokeWidth={4} />
              <T x={0} y={14} size={42} weight={700} fill={theme.ink} font={FONTS.display}>{p.lbl}</T>
            </g>
          );
        })
      ) : (
        <g>
          {[
            { x: cx - span * 1.15, lbl: 'x²', bg: theme.tealFill, st: theme.teal },
            { x: cx, lbl: '5x', bg: theme.goldFill, st: theme.gold },
            { x: cx + span * 1.15, lbl: '6', bg: theme.tealFill, st: theme.teal },
          ].map((item, i) => (
            <g key={i} transform={`translate(${item.x} ${botY}) scale(${1 + (i === 1 ? Math.sin(Math.PI * merge) * 0.12 : 0)})`}>
              <rect x={-58} y={-38} width={116} height={76} rx={14} fill={item.bg} stroke={item.st} strokeWidth={5} />
              <T x={0} y={15} size={46} weight={700} fill={theme.ink} font={FONTS.display}>{item.lbl}</T>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

// ---------- reversereplay: closing callback strip gliding backwards across the course metaphors (B026) ----------
function ReverseReplay({ s, a, w, h, t }) {
  const replay = clamp(s.replay ?? 0, 0, 1);
  const re = EASE_EDITORIAL(replay);
  const cy = h * 0.50;
  const cardW = Math.min(286, w * 0.285);
  const cardH = Math.min(130, h * 0.62);
  const xs = [w * 0.20, w * 0.50, w * 0.80];
  const cards = [
    { x: xs[0], title: '3 × 4 = 12', sub: 'Oranges', color: theme.gold, fill: theme.goldFill, stage: 0.9 },
    { x: xs[1], title: '2(x + 3)', sub: 'Ribbon', color: theme.teal, fill: theme.tealFill, stage: 0.5 },
    { x: xs[2], title: '(x+2)(x+3)', sub: 'Area box', color: theme.ink, fill: theme.surface2, stage: 0.1 },
  ];
  return (
    <g>
      {/* Rewind arrow gliding right -> left behind cards */}
      <path d={`M${xs[2]} ${cy - cardH * 0.66} Q${w / 2} ${cy - cardH * 1.02} ${xs[0]} ${cy - cardH * 0.66}`} fill="none" stroke={theme.gold} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 10" />
      <path d={`M${xs[0]} ${cy - cardH * 0.66} l18 -14 M${xs[0]} ${cy - cardH * 0.66} l20 12`} fill="none" stroke={theme.gold} strokeWidth={5} strokeLinecap="round" />
      {/* Three miniature course callback cards */}
      {cards.map((c, i) => {
        const active = 1 - Math.min(1, Math.abs(re - c.stage) * 2.6);
        const lift = -active * 22;
        return (
          <g key={i} transform={`translate(${c.x} ${cy + lift}) scale(${0.94 + 0.10 * active})`}>
            <rect x={-cardW / 2 + 4} y={-cardH / 2 + 6} width={cardW} height={cardH} rx={16} fill={theme.shadowInk} opacity={0.28} />
            <rect x={-cardW / 2} y={-cardH / 2} width={cardW} height={cardH} rx={16} fill={c.fill} stroke={active > 0.3 ? theme.gold : c.color} strokeWidth={active > 0.3 ? 6 : SW} />
            <T x={0} y={4} size={Math.max(39, Math.min(40, cardW * 0.155))} weight={700} fill={theme.ink} font={FONTS.display}>{c.title}</T>
            <T x={0} y={46} size={40} weight={600} fill={theme.muted}>{c.sub}</T>
          </g>
        );
      })}
    </g>
  );
}

export const GENERATORS = {
  rewind: Rewind,
  liketerms: LikeTerms,
  giftwrap: GiftWrap,
  tilesplit: TileSplit,
  foilarcs: FoilArcs,
  reversereplay: ReverseReplay,
  chips: Chips,
  meter: Meter,
  tiles: Tiles,
  tree: Tree,
  timeline: Timeline,
  graph2: Graph2,
  shape: Shape,
  fractionbar: FractionBar,
  ladder: Ladder,
  turn: Turn,
  balance: Balance,
  clock: Clock,
  vehicle: Vehicle,
  person: Person,
  matrixwarp: MatrixWarp,
  comparisonbridge: ComparisonBridge,
  layoutmorph: LayoutMorph,
  syntaxrail: SyntaxRail,
  bags: Bags,
};
export const GEN_NAMES = Object.keys(GENERATORS);

export function Visual({ a, s, w, h, t }) {
  const G = GENERATORS[a.gen];
  if (!G) return null;
  return <G s={s} a={{ ...(a.props ?? {}), color: a.color }} w={w} h={h} t={t} />;
}
