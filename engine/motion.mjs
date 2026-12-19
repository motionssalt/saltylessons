import {moveTransform, STEADY_CAPABLE} from './round6-motion.mjs';
import { entrance as presetEntrance } from './presets.mjs';

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Natural handwriting speed: slow lift-off, smooth mid-stroke flow, gentle deceleration
export const easeNaturalStroke = (t) => {
  const x = clamp(t);
  return clamp(x + 0.08 * Math.sin(Math.PI * 2 * x - Math.PI / 2) + 0.08);
};

// Analytical underdamped/critically-damped spring solver (expressive 8-12% overshoot on pop/drop/stretch)
export const SPRING_PRESETS = {
  pop: { stiffness: 230, damping: 12, mass: 0.75, overshoot: true },
  settle: { stiffness: 140, damping: 20, mass: 1.0, overshoot: false },
  drop: { stiffness: 200, damping: 13, mass: 0.9, overshoot: true },
  stretch: { stiffness: 185, damping: 11, mass: 0.85, overshoot: true },
};

export function solveSpring(frame, fps = 30, presetName = 'pop') {
  if (frame <= 0) return 0;
  const cfg = SPRING_PRESETS[presetName] ?? SPRING_PRESETS.pop;
  const t = frame / fps;
  const w0 = Math.sqrt(cfg.stiffness / cfg.mass);
  const zeta = cfg.damping / (2 * Math.sqrt(cfg.stiffness * cfg.mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

// Squash & stretch + anticipation + follow-through for objects & labels
export function entranceTransform({
  preset = 'settle',
  entrance = null,
  frame = 0,
  startFrame = 0,
  fps = 30,
  steady = false,
}) {
  const local = frame - startFrame;
  if (local < 0) {
    return { visible: false, opacity: 0, tx: 0, ty: 0, scaleX: 0, scaleY: 0, rotate: 0 };
  }
  const mode = entrance || preset;
  if (mode === 'none') return {visible:true,opacity:1,tx:0,ty:0,scaleX:1,scaleY:1,rotate:0};
  const named = (!steady || STEADY_CAPABLE.has(mode)) && moveTransform(mode, local, fps, 'enter');
  if (named) return named;
  // Working text, equations and diagrams: editorial ease-out, 12 px rise, 0.42 s, zero bounce (Appendix A)
  if (steady || mode === 'settle') {
    const e = presetEntrance('editorial', local / fps);
    return { visible: true, opacity: e.opacity, tx: 0, ty: e.ty, scaleX: e.scale, scaleY: e.scale, rotate: 0 };
  }
  if (mode === 'pop') {
    // 2 frames of anticipation (subtle compress) then snappy pop overshoot (~9%)
    if (local < 2) {
      const a = local / 2;
      return {
        visible: true,
        opacity: 0.5 + 0.5 * a,
        tx: 0,
        ty: 6 * a,
        scaleX: 0.92 + 0.04 * a,
        scaleY: 0.86,
        rotate: -1.2 * a,
      };
    }
    const s = solveSpring(local - 2, fps, 'pop');
    const vel = s - solveSpring(Math.max(0, local - 3), fps, 'pop');
    const stretch = clamp(vel * 0.9, -0.14, 0.16);
    return {
      visible: true,
      opacity: clamp(local / 4),
      tx: 0,
      ty: (1 - s) * 26,
      scaleX: clamp(0.65 + 0.35 * s - stretch * 0.5, 0.5, 1.3),
      scaleY: clamp(0.65 + 0.35 * s + stretch * 0.5, 0.5, 1.3),
      rotate: clamp((1 - s) * 3.5, -5, 5),
    };
  }
  if (mode === 'drop') {
    const s = solveSpring(local, fps, 'drop');
    const y = (1 - s) * -78;
    const impactWindow = Math.exp(-Math.pow((local - fps * 0.18) / (fps * 0.08), 2));
    const squash = 0.16 * impactWindow;
    return {
      visible: true,
      opacity: clamp(local / 3),
      tx: 0,
      ty: y,
      scaleX: 1 + squash,
      scaleY: 1 / (1 + squash),
      rotate: clamp((1 - s) * -2.5, -4, 4),
    };
  }
  if (mode === 'stretch') {
    if (local < 2) {
      return {
        visible: true,
        opacity: 0.7,
        tx: -12,
        ty: 0,
        scaleX: 0.78,
        scaleY: 1.16,
        rotate: -1.5,
      };
    }
    const s = solveSpring(local - 2, fps, 'stretch');
    const overshoot = s - 1;
    return {
      visible: true,
      opacity: clamp(local / 4),
      tx: (1 - s) * -42,
      ty: 0,
      scaleX: clamp(0.82 + 0.18 * s + overshoot * 0.35, 0.6, 1.28),
      scaleY: clamp(1.12 - 0.12 * s - overshoot * 0.25, 0.75, 1.22),
      rotate: clamp((1 - s) * 2.4, -4, 4),
    };
  }
  if (mode === 'slideLeft' || mode === 'slideRight') {
    const dir = mode === 'slideLeft' ? 1 : -1;
    const s = solveSpring(local, fps, 'pop');
    return {
      visible: true,
      opacity: clamp(local / 5),
      tx: dir * (1 - s) * 90,
      ty: 0,
      scaleX: 1,
      scaleY: 1,
      rotate: dir * (1 - s) * 2.2,
    };
  }
  const s = solveSpring(local, fps, 'settle');
  return {
    visible: true,
    opacity: clamp(local / 5),
    tx: 0,
    ty: (1 - s) * 18,
    scaleX: 0.94 + 0.06 * s,
    scaleY: 0.94 + 0.06 * s,
    rotate: 0,
  };
}

export function exitTransform({
  exit = 'shrinkPop',
  frame = 0,
  exitStartFrame = 99999,
  durationFrames = 10,
  fps = 30,
  steady = false,
  carry = false,
}) {
  if (carry || frame < exitStartFrame) {
    return { opacity: 1, tx: 0, ty: 0, scaleX: 1, scaleY: 1, rotate: 0 };
  }
  const named = (!steady || STEADY_CAPABLE.has(exit)) && moveTransform(exit, frame - exitStartFrame, fps, 'exit');
  if (named) return named;
  if (steady && !['none','shrinkPop','slideLeft','dropOut'].includes(exit)) return {opacity:1,tx:0,ty:0,scaleX:1,scaleY:1,rotate:0};
  const u = clamp((frame - exitStartFrame) / Math.max(1, durationFrames));
  const e = easeInOutCubic(u);
  if (exit === 'none') {
    return { opacity: 1, tx: 0, ty: 0, scaleX: 1, scaleY: 1, rotate: 0 };
  }
  if (exit === 'slideLeft') {
    return { opacity: 1 - e, tx: -110 * e, ty: 0, scaleX: 1 - 0.06 * e, scaleY: 1 - 0.06 * e, rotate: -2 * e };
  }
  if (exit === 'dropOut') {
    return { opacity: 1 - e, tx: 0, ty: 65 * e, scaleX: 1 + 0.08 * e, scaleY: 1 - 0.14 * e, rotate: 0 };
  }
  return {
    opacity: 1 - e,
    tx: 0,
    ty: -12 * e,
    scaleX: 1 - 0.16 * e,
    scaleY: 1 - 0.16 * e,
    rotate: 0,
  };
}

// Impact shake: 4-8 px amplitude, 200-300 ms with exponential decay (only on reveals/mistakes, max once per 20 s)
export function computeImpact(frame, impactFrame, fps = 30, kind = 'reveal') {
  const local = frame - impactFrame;
  const shakeFrames = Math.round(fps * 0.27); // 270 ms within 200-300 ms spec
  const fxFrames = Math.round(fps * 0.45);
  if (local < 0 || local > fxFrames) {
    return { active: false, shakeX: 0, shakeY: 0, flash: 0, particles: [] };
  }
  const inShake = local <= shakeFrames;
  const decay = Math.exp(-local / (fps * 0.085));
  const amp = kind === 'mistake' ? 7 : 5;
  const shakeX = inShake ? Math.sin(local * 2.9) * amp * decay : 0;
  const shakeY = inShake ? Math.cos(local * 3.3) * (amp * 0.48) * decay : 0;
  const flash = clamp(1 - local / (fps * 0.25)) * 0.55;
  const pProgress = easeOutCubic(local / fxFrames);
  const count = kind === 'mistake' ? 8 : 10;
  const particles = Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 + (idx % 2 ? 0.18 : -0.1);
    const dist = (kind === 'mistake' ? 54 : 74) * pProgress * (0.85 + 0.25 * (idx % 3));
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      r: (1 - pProgress) * (idx % 2 === 0 ? 6 : 4),
      opacity: clamp(1 - pProgress) * 0.9,
    };
  });
  return { active: true, shakeX, shakeY, flash, particles };
}

export function computeCamera({
  camera = null,
  frame = 0,
  fps = 30,
  durationInFrames = 90,
  width = 1920,
  height = 1080,
  focusY = null,
  focusX = null,
}) {
  const mode = typeof camera === 'string' ? camera : camera?.mode ?? 'followActive';
  if (mode === 'static') {
    return { zoom: 1, panX: 0, panY: 0 };
  }
  const sec = frame / fps;
  const totalSec = durationInFrames / fps;
  const progress = clamp(frame / Math.max(1, durationInFrames - 1));
  const cfg = typeof camera === 'object' && camera !== null ? camera : {};
  const targetX = cfg.focusX != null ? (cfg.focusX <= 1 ? cfg.focusX * width : cfg.focusX) : (focusX ?? width / 2);
  const targetY = cfg.focusY != null ? (cfg.focusY <= 1 ? cfg.focusY * height : cfg.focusY) : (focusY ?? height / 2);

  if (mode === 'zoomFocus') {
    const fromSec = cfg.fromSec ?? 0.3;
    const toSec = cfg.toSec ?? Math.max(fromSec + 1.2, totalSec * 0.78);
    const t = easeInOutCubic(clamp((sec - fromSec) / Math.max(0.4, toSec - fromSec)));
    const fromZoom = cfg.fromZoom ?? 1.0;
    const toZoom = cfg.toZoom ?? 1.38;
    const zoom = fromZoom + (toZoom - fromZoom) * t;
    const pull = (zoom - 1) / zoom;
    return {
      zoom,
      panX: (width / 2 - targetX) * pull,
      panY: clamp((height / 2 - targetY) * pull * 0.65, -height * 0.14, height * 0.14),
    };
  }
  if (mode === 'pushIn') {
    const maxZoom = cfg.zoom ?? 1.12;
    const t = easeInOutCubic(clamp(progress / 0.72));
    const settleBack = progress > 0.88 ? easeInOutCubic((progress - 0.88) / 0.12) * 0.04 : 0;
    const zoom = 1 + (maxZoom - 1) * t - settleBack;
    const panX = clamp((width / 2 - targetX) * 0.32 * t, -width * 0.08, width * 0.08);
    const panY = clamp((height / 2 - targetY) * 0.16 * t, -height * 0.02, height * 0.025);
    return { zoom, panX, panY };
  }
  if (mode === 'pan') {
    const zoom = cfg.zoom ?? 1.10;
    const fromX = cfg.fromX ?? -0.06 * width;
    const toX = cfg.toX ?? 0.06 * width;
    const t = easeInOutCubic(progress);
    return {
      zoom: 1 + (zoom - 1) * Math.sin(Math.PI * clamp(progress * 1.15, 0, 1)),
      panX: -(fromX + (toX - fromX) * t),
      panY: (height / 2 - targetY) * 0.25 * Math.sin(Math.PI * progress),
    };
  }
  if (mode === 'pullBack') {
    const startZoom = cfg.fromZoom ?? 1.24;
    const t = easeInOutCubic(clamp(progress / 0.75));
    const zoom = startZoom - (startZoom - 1) * t;
    const panX = (width / 2 - targetX) * 0.25 * (1 - t);
    const panY = (height / 2 - targetY) * 0.25 * (1 - t);
    return { zoom, panX, panY };
  }
  // ---- Round 6 camera language: roll (deg), blur (px, stage), bgZoom / bgBlur (background layers) ----
  const easeOutBack = (x, c = 1.9) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  if (mode === 'whipPan') {
    // Arrival whip: frame hurtles in from one side, overshoots, settles. Pair it with a scene_change.
    const dir = cfg.dir === 'left' ? -1 : 1;
    const dur = clamp(cfg.dur ?? 0.55, 0.3, 1.2);
    const u = clamp(sec / dur);
    const e = easeOutBack(u, 1.2);
    const peak = Math.sin(Math.PI * Math.min(1, u * 1.15)); // motion-blur peaks mid-whip
    return {
      zoom: 1 + 0.05 * (1 - u),
      panX: dir * width * 0.62 * (1 - e),
      panY: 0,
      roll: dir * 1.4 * (1 - u) * (1 - u),
      blur: 16 * peak * (1 - u * 0.4),
      bgZoom: 1, bgBlur: 0,
    };
  }
  if (mode === 'dollyZoom') {
    // Vertigo: subject framing holds while the background stretches away (foreground in, background out).
    const amt = clamp(cfg.amount ?? 0.22, 0.08, 0.5);
    const t = easeInOutCubic(clamp(progress / 0.85));
    return {
      zoom: 1 + amt * t,
      panX: (width / 2 - targetX) * 0.18 * t,
      panY: (height / 2 - targetY) * 0.1 * t,
      roll: 0, blur: 0,
      bgZoom: 1 - amt * 0.9 * t, // background recedes while the subject grows
      bgBlur: 0,
    };
  }
  if (mode === 'rackFocus') {
    // Focus pull: stage starts soft and sharpens while the background layers soften and drift.
    const dur = clamp(cfg.dur ?? 0.9, 0.4, 2.0);
    const t = easeInOutCubic(clamp((sec - (cfg.fromSec ?? 0.1)) / dur));
    return {
      zoom: 1 + 0.035 * t, panX: 0, panY: 0, roll: 0,
      blur: (cfg.fromBlur ?? 11) * (1 - t) * (cfg.defocusIn ? clamp(sec / cfg.defocusIn) : 1), // defocusIn (s): soften first, then pull focus (use on continuations)
      bgZoom: 1, bgBlur: 6 * t,
    };
  }
  if (mode === 'handheld') {
    // Handheld micro-drift: layered incommensurate sines, smooth (no jitter), slight roll.
    const a = clamp(cfg.amount ?? 1, 0.2, 2.5), seed = cfg.seed ?? 0;
    const n = (f1, f2, ph) => Math.sin(sec * f1 + ph + seed) * 0.65 + Math.sin(sec * f2 + ph * 1.7 + seed) * 0.35;
    return {
      zoom: 1.025,
      panX: 7 * a * n(1.3, 2.9, 0.4),
      panY: 5 * a * n(1.7, 3.3, 1.9),
      roll: 0.28 * a * n(0.9, 2.3, 2.6),
      blur: 0, bgZoom: 1, bgBlur: 0,
    };
  }
  if (mode === 'punchIn') {
    // Punch-in on a key word: fast overshoot to zoom, brief hold, slower ease back.
    const at = cfg.at ?? 0.6, zoomTo = cfg.zoom ?? 1.32;
    const inDur = 0.2, hold = cfg.hold ?? 0.7, outDur = 0.7;
    let z = 0;
    if (sec >= at && sec < at + inDur) z = easeOutBack((sec - at) / inDur, 1.6);
    else if (sec >= at + inDur && sec < at + inDur + hold) z = 1;
    else if (sec >= at + inDur + hold) z = 1 - easeInOutCubic(clamp((sec - at - inDur - hold) / outDur));
    return {
      zoom: 1 + (zoomTo - 1) * z,
      panX: (width / 2 - targetX) * 0.5 * z * (1 - 1 / zoomTo),
      panY: (height / 2 - targetY) * 0.35 * z * (1 - 1 / zoomTo),
      roll: 0, blur: 0, bgZoom: 1, bgBlur: 0,
    };
  }
  // Default 'followActive': subtle push-in onto active row/step, gentle pull-back at end
  const push = easeInOutCubic(clamp(frame / Math.max(1, fps * 0.8)));
  const endPull = progress > 0.86 ? easeInOutCubic((progress - 0.86) / 0.14) : 0;
  const zoom = 1 + 0.09 * push * (1 - endPull);
  const panX = clamp((width / 2 - targetX) * 0.22 * push * (1 - endPull), -width * 0.06, width * 0.06);
  const panY = clamp((height / 2 - targetY) * 0.16 * push * (1 - endPull), -height * 0.016, height * 0.022);
  return { zoom, panX, panY };
}
