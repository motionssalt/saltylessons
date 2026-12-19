// G5: motion system. Pure functions, no React. Numbers come from Appendix A section 3 (Margin) except where
// Victor's explicit wants (expressive bounce, impact shake) override: those are confined to tactile objects,
// labels, answers, reveals and mistakes.
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

// ---- cubic-bezier solver (CSS semantics) ----
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = X(t) - x; if (Math.abs(e) < 1e-6) return Y(t); const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 30; i++) { const e = X(t); if (Math.abs(e - x) < 1e-6) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
}
export const EASE_EDITORIAL = cubicBezier(0.16, 1, 0.3, 1);
export const EASE_MORPH = cubicBezier(0.45, 0, 0.55, 1);
export const EASE_LINEAR = (t) => clamp(t);

// ---- durations in seconds (Appendix A 3.2) ----
export const DUR = {
  entrance: 0.42, entranceMin: 0.35, entranceMax: 0.5,
  termFade: 0.32, termStagger: 0.12,
  stroke: 0.25, strokeMin: 0.15, strokeMax: 0.35,
  rearrange: 0.55, rearrangeMin: 0.45, rearrangeMax: 0.7,
  park: 0.6, parkMin: 0.55, parkMax: 0.65,
  crossfade: 0.4, crossfadeMin: 0.3, crossfadeMax: 0.5,
  camera: 1.2, cameraMin: 0.8, cameraMax: 2.0,
};

// ---- springs: closed-form underdamped solver ----
export const SPRINGS = {
  tactile: {stiffness: 320, damping: 28, mass: 1},      // <=3% overshoot, settles < 0.40 s (Appendix A SPRING_TACTILE)
  expressive: {stiffness: 300, damping: 20, mass: 1},   // ~9% overshoot: Victor's bouncy wants for labels/answers/reveals
};
export function spring(t, cfg) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(cfg.stiffness / cfg.mass), z = cfg.damping / (2 * Math.sqrt(cfg.stiffness * cfg.mass));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}
export function springStats(cfg, dt = 1 / 600, horizon = 2) {
  let peak = 0, settle = 0;
  for (let t = 0; t <= horizon; t += dt) { const v = spring(t, cfg); peak = Math.max(peak, v); if (Math.abs(v - 1) > 0.02) settle = t; }
  return {overshoot: peak - 1, settle};
}

// ---- entrances: returns {opacity, ty, scale, sx, sy} for local time t (s) ----
export function entrance(kind, t) {
  if (t < 0) return {opacity: 0, ty: 0, scale: 1, sx: 1, sy: 1};
  if (kind === 'editorial') { // working text, equations, diagrams: steady, zero bounce
    const u = EASE_EDITORIAL(t / DUR.entrance);
    return {opacity: clamp(t / 0.3), ty: 12 * (1 - u), scale: 0.97 + 0.03 * u, sx: 1, sy: 1};
  }
  if (kind === 'tactile') { // badges, tiles, pins: <=3% overshoot
    const s = spring(t, SPRINGS.tactile);
    return {opacity: clamp(t / 0.2), ty: 10 * (1 - s), scale: 0.9 + 0.1 * s, sx: 1, sy: 1};
  }
  if (kind === 'expressive') { // labels, answers, reveals, story objects: anticipation + overshoot + squash/stretch
    const ant = 0.06; // anticipation: tiny compress before launch
    if (t < ant) { const a = t / ant; return {opacity: 0.6 * a, ty: 4 * a, scale: 0.88, sx: 1 + 0.05 * a, sy: 1 - 0.08 * a}; }
    const tt = t - ant, s = spring(tt, SPRINGS.expressive);
    const v = s - spring(Math.max(0, tt - 1 / 60), SPRINGS.expressive); // velocity proxy for stretch
    const st = clamp(v * 6, -0.1, 0.12);
    return {opacity: clamp(tt / 0.15), ty: 18 * (1 - s), scale: 0.8 + 0.2 * s, sx: 1 - st * 0.5, sy: 1 + st * 0.5};
  }
  throw Error(`unknown entrance ${kind}`);
}
// which entrance a given action kind uses (working content steady; tactile/answers expressive)
export function entranceKindFor(a) {
  if (a.impact === 'reveal' || a.impact === 'mistake' || a.pop || a.preset === 'pop' || a.preset === 'stretch' || a.preset === 'drop') return 'expressive';
  if (a.kind === 'story' || a.kind === 'swap' || a.kind === 'countdown') return 'expressive';
  if (a.kind === 'pointer' || a.kind === 'arrow' || a.kind === 'circle') return 'tactile';
  return 'editorial';
}

// ---- equation term-by-term reveal: per-term alpha at time t ----
export function termReveal(n, t) {
  return Array.from({length: n}, (_, i) => {
    const u = clamp((t - i * DUR.termStagger) / DUR.termFade);
    const e = EASE_EDITORIAL(u);
    return {opacity: e, ty: 8 * (1 - e)};
  });
}
export const termRevealDuration = (n) => (n - 1) * DUR.termStagger + DUR.termFade;

// ---- parking: solved step shrinks 1 -> 0.28 toward the top-left corner and dims to 30% ----
export function park(t, from = {x: 0, y: 0}, to = {x: 0, y: 0}) {
  const u = EASE_MORPH(t / DUR.park);
  return {scale: 1 - 0.72 * u, opacity: 1 - 0.7 * u, x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u};
}

// ---- stroke trim with visible pen tip ----
export function strokeTrim(t, dur = DUR.stroke) { const u = EASE_LINEAR(t / dur); return {progress: u, tipVisible: u > 0 && u < 1}; }

// ---- camera push: 1.0 -> zoom over 0.8-2.0 s with morph ease; never faster than 0.6 s ----
export function cameraPush(t, zoom = 1.08, dur = DUR.camera) {
  const d = clamp(dur, DUR.cameraMin, DUR.cameraMax);
  return 1 + (zoom - 1) * EASE_MORPH(t / d);
}

// ---- ambient layer (always on): smooth drift + breathing + parallax vector, so holds feel alive without jitter ----
export function ambient(tSec, seed = 0) {
  return {
    drift: 1 + 0.018 * (0.5 - 0.5 * Math.cos(tSec * 0.42 + seed)),
    driftX: 5.5 * Math.sin(tSec * 0.31 + seed),
    driftY: 3.0 * Math.cos(tSec * 0.27 + seed * 1.3),
    breathe: 0.5 + 0.5 * Math.sin(tSec * 2.1 + seed),
    floatY: 3.2 * Math.sin(tSec * 1.05 + seed),
  };
}

// ---- kinetic typography presets & secondary follow-through ----
export const KINETIC_STYLES = ['beatPop', 'maskSlide', 'slam', 'reveal', 'wave'];
export function secondaryLag(t, delay = 0.065, dur = 0.30) {
  return EASE_MORPH(clamp((t - delay) / dur));
}

// ---- impact shake: 4-8 px, 200-300 ms, exponential decay; max one per 20 s ----
export const SHAKE = {minPx: 4, maxPx: 8, minMs: 200, maxMs: 300, minGapSec: 0}; // Round 7: no forced gap cap
export function shake(t, kind = 'reveal') {
  const dur = (kind === 'mistake' ? SHAKE.maxMs : 240) / 1000, amp = kind === 'mistake' ? SHAKE.maxPx : 5;
  if (t < 0 || t > dur) return {x: 0, y: 0, active: false};
  const decay = Math.exp(-5 * t / dur) * (1 - t / dur);
  return {x: amp * decay * Math.sin(t * 2 * Math.PI * 24), y: amp * 0.6 * decay * Math.cos(t * 2 * Math.PI * 19), active: true};
}
// events: [{t, kind}] in global seconds. Keeps the first and drops (downgrades) any impact closer than minGapSec.
export function limitImpacts(events, minGapSec = SHAKE.minGapSec) {
  let last = -Infinity; const kept = [], dropped = [];
  for (const e of [...events].sort((a, b) => a.t - b.t)) {
    if (e.t - last >= minGapSec) { kept.push(e); last = e.t; } else dropped.push(e);
  }
  return {kept, dropped};
}

// ---- cadence: a meaningful visual event at least every 3.5 s, never a hold above 4.5 s ----
export const CADENCE = {target: 3.5, maxHold: 4.5};
export function gaps(times, end) { const ts = [0, ...[...times].sort((a, b) => a - b), end]; return ts.slice(1).map((t, i) => ({from: ts[i], len: t - ts[i]})); }
export function cadenceCheck(times, end, {maxHold = CADENCE.maxHold, allow = []} = {}) {
  return gaps(times, end).filter((g) => g.len > maxHold && !allow.some(([a, b]) => g.from >= a && g.from + g.len <= b + 1e-6)).map((g) => `static hold of ${g.len.toFixed(1)} s at ${g.from.toFixed(1)} s (max ${maxHold} s)`);
}
// plan filler "focus pulses" (underline sweep / ring pulse on the active element) wherever the gap exceeds the target
export function planFocusPulses(times, end, {target = CADENCE.target} = {}) {
  const out = []; const ts = [0, ...[...times].sort((a, b) => a - b)];
  for (let i = 0; i < ts.length; i++) {
    const a = ts[i], b = i + 1 < ts.length ? ts[i + 1] : end;
    const n = b - a > target ? Math.ceil((b - a) / target) - 1 : 0;
    for (let k = 1; k <= n; k++) out.push(+(a + (b - a) * k / (n + 1)).toFixed(3));
  }
  return out.sort((x, y) => x - y);
}
