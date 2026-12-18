import data from 'hersheytext/hersheytext.json' with { type: 'json' };

const font = data.futural.chars;

export function parseStrokePoints(d, offsetX = 0) {
  const nums = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const pts = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    pts.push([nums[i] + offsetX, nums[i + 1]]);
  }
  return pts;
}

export function strokeTipAt(strokes, p) {
  if (!strokes.length || p <= 0 || p >= 1) return null;
  const idx = Math.min(strokes.length - 1, Math.floor(p * strokes.length));
  const local = p * strokes.length - idx;
  const st = strokes[idx];
  const pts = st.pts ?? parseStrokePoints(st.d, st.x);
  if (!pts.length) return null;
  if (pts.length === 1) return { x: pts[0][0], y: pts[0][1] };
  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(len);
    total += len;
  }
  if (total <= 0) return { x: pts[0][0], y: pts[0][1] };
  let target = local * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const r = segs[i] > 0 ? Math.max(0, Math.min(1, target / segs[i])) : 0;
      return {
        x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r,
        y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r,
      };
    }
    target -= segs[i];
  }
  const last = pts[pts.length - 1];
  return { x: last[0], y: last[1] };
}

export function glyphs(text) {
  let x = 0;
  const strokes = [];
  for (const c of text.replaceAll('−', '-').replaceAll('×', 'x').replaceAll('’', "'")) {
    if (c === ' ') {
      x += 12;
      continue;
    }
    const g = font[c.charCodeAt(0) - 33];
    if (!g) throw Error(`No stroke glyph for ${c}`);
    for (const d of g.d.match(/M[^M]*/g) ?? []) {
      strokes.push({ x, d, pts: parseStrokePoints(d, x) });
    }
    x += g.o ? 2 * g.o : 20;
  }
  return { width: x, strokes };
}
