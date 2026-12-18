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

// Analytical underdamped/critically-damped spring solver (matches Remotion spring physics)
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
    const val = 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    return val;
  }
  const val = 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  return val;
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

  // Steady working steps: crisp, authoritative settle with zero wobble
  if (steady || mode === 'settle') {
    const s = solveSpring(local, fps, 'settle');
    const op = clamp(local / Math.max(1, fps * 0.16));
    return {
      visible: true,
      opacity: op,
      tx: 0,
      ty: (1 - s) * 22,
      scaleX: 0.97 + 0.03 * s,
      scaleY: 0.97 + 0.03 * s,
      rotate: 0,
    };
  }

  if (mode === 'pop') {
    // 2 frames of anticipation (subtle compress) then snappy pop overshoot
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
    // Squash on impact near s ≈ 1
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

  // Fallback purposeful zoom-settle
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
  carry = false,
}) {
  if (carry || frame < exitStartFrame) {
    return { opacity: 1, tx: 0, ty: 0, scaleX: 1, scaleY: 1, rotate: 0 };
  }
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
  // Default shrinkPop
  return {
    opacity: 1 - e,
    tx: 0,
    ty: -12 * e,
    scaleX: 1 - 0.16 * e,
    scaleY: 1 - 0.16 * e,
    rotate: 0,
  };
}

export function computeImpact(frame, impactFrame, fps = 30, kind = 'reveal') {
  const local = frame - impactFrame;
  if (local < 0 || local > Math.round(fps * 0.55)) {
    return { active: false, shakeX: 0, shakeY: 0, flash: 0, particles: [] };
  }
  const decay = Math.exp(-local / (fps * 0.11));
  const amp = kind === 'mistake' ? 7 : 5;
  const shakeX = Math.sin(local * 2.7) * amp * decay;
  const shakeY = Math.cos(local * 3.1) * (amp * 0.45) * decay;
  const flash = clamp(1 - local / (fps * 0.25)) * 0.55;
  const pProgress = easeOutCubic(local / (fps * 0.45));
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

  const progress = clamp(frame / Math.max(1, durationInFrames - 1));
  const targetX = focusX ?? width / 2;
  const targetY = focusY ?? height / 2;

  const cfg = typeof camera === 'object' && camera !== null ? camera : {};

  if (mode === 'pushIn') {
    const maxZoom = cfg.zoom ?? 1.15;
    const t = easeInOutCubic(clamp(progress / 0.72));
    const settleBack = progress > 0.88 ? easeInOutCubic((progress - 0.88) / 0.12) * 0.04 : 0;
    const zoom = 1 + (maxZoom - 1) * t - settleBack;
    const panX = clamp((width / 2 - targetX) * 0.32 * t, -width * 0.08, width * 0.08);
    const panY = clamp((height / 2 - targetY) * 0.34 * t, -height * 0.075, height * 0.075);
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
    const startZoom = cfg.fromZoom ?? 1.16;
    const t = easeInOutCubic(clamp(progress / 0.75));
    const zoom = startZoom - (startZoom - 1) * t;
    const panY = (height / 2 - targetY) * 0.28 * (1 - t);
    return { zoom, panX: 0, panY };
  }

  // Default 'followActive': subtle push-in onto active row/step, gentle pull-back at end
  const push = easeInOutCubic(clamp(frame / Math.max(1, fps * 0.8)));
  const endPull = progress > 0.86 ? easeInOutCubic((progress - 0.86) / 0.14) : 0;
  const zoom = 1 + 0.09 * push * (1 - endPull);
  const panX = clamp((width / 2 - targetX) * 0.22 * push * (1 - endPull), -width * 0.06, width * 0.06);
  const panY = clamp((height / 2 - targetY) * 0.26 * push * (1 - endPull), -height * 0.055, height * 0.055);
  return { zoom, panX, panY };
}
