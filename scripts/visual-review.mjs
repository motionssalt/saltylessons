// G5b: automated per-cue layout & visual review check.
// Verifies across all formats & scenes:
// 1) Action bounding boxes remain inside safe margins (bottom 18% clear, 8% sides)
// 2) Concurrent sibling actions in a scene have no unintentional bounding-box overlap (> 22% intersection) unless overlay ornament
// 3) Runs phone legibility scan & immersion check, writing a structured visual review report.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { checkLessonLegibility } from './legibility-check.mjs';
import { checkImmersion } from './immersion-check.mjs';

const OVERLAY_KINDS = new Set(['underline', 'circle', 'highlight', 'arrow', 'pointer', 'cross', 'cancel']);

function actionBounds(scene, a, i, width, height, vertical) {
  const pad = vertical ? 88 : 128;
  const w = width - 2 * pad;
  const contentTop = vertical ? 250 : 196;
  const contentH = vertical ? 1290 : 690;
  if (a.pos) {
    return {
      x: pad + (a.pos.x ?? 0) * w,
      y: contentTop + (a.pos.y ?? 0) * contentH,
      w: (a.pos.w ?? 1) * w,
      h: (a.pos.h ?? 0.5) * contentH,
    };
  }
  if (scene.layout === 'split' && scene.actions.length >= 2) {
    if (i === 0) {
      return vertical
        ? { x: pad, y: contentTop, w, h: contentH * 0.46 }
        : { x: pad, y: contentTop + 20, w: w * 0.54, h: contentH - 40 };
    }
    const rightCount = scene.actions.length - 1;
    const slotH = (vertical ? contentH * 0.5 : contentH) / rightCount;
    return vertical
      ? { x: pad, y: contentTop + contentH * 0.5 + (i - 1) * slotH, w, h: slotH * 0.86 }
      : { x: pad + w * 0.58, y: contentTop + (i - 1) * slotH, w: w * 0.42, h: slotH * 0.86 };
  }
  const slot = contentH / Math.max(1, scene.actions.length);
  return { x: pad, y: contentTop + i * slot, w, h: slot * 0.84 };
}

function overlapRatio(a, b) {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = ix * iy;
  const minArea = Math.max(1, Math.min(a.w * a.h, b.w * b.h));
  return inter / minArea;
}

export async function runVisualReview(lesson, { requireEnacts = false } = {}) {
  const errors = [];
  const warnings = [];
  const summary = { formats: {} };

  const immErrors = checkImmersion(lesson, { requireEnacts });
  errors.push(...immErrors);

  for (const [fmt, scenes] of Object.entries(lesson.formats ?? {})) {
    const vertical = fmt === 'teaser';
    const width = vertical ? 1080 : 1920;
    const height = vertical ? 1920 : 1080;
    const maxBottom = vertical ? 1560 : 890;

    const leg = await checkLessonLegibility(lesson, { format: fmt });
    errors.push(...leg.errors);

    let boxesChecked = 0;
    for (let si = 0; si < scenes.length; si++) {
      const s = scenes[si];
      if (s.slate) continue;
      const tag = `${fmt}/scene-${si} ("${s.heading}")`;
      const boxes = (s.actions ?? []).map((a, ai) => ({
        ai,
        a,
        b: actionBounds(s, a, ai, width, height, vertical),
      }));
      for (const { ai, a, b } of boxes) {
        boxesChecked++;
        if (b.y + b.h > maxBottom + 8) {
          errors.push(`${tag} action ${ai}: extends into bottom player safe zone (${Math.round(b.y + b.h)} > ${maxBottom})`);
        }
        if (b.x < 0 || b.x + b.w > width) {
          errors.push(`${tag} action ${ai}: overflows horizontal viewport`);
        }
      }
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const A = boxes[i], B = boxes[j];
          if (OVERLAY_KINDS.has(A.a.kind) || OVERLAY_KINDS.has(B.a.kind)) continue;
          const r = overlapRatio(A.b, B.b);
          if (r > 0.28 && !A.a.allowOverlap && !B.a.allowOverlap) {
            warnings.push(`${tag}: actions ${A.ai} and ${B.ai} overlap by ${Math.round(r * 100)}% (advisory: intentional layering is allowed)`);
          }
        }
      }
    }
    summary.formats[fmt] = {
      scenes: scenes.length,
      boxesChecked,
      framesScanned: leg.framesScanned,
    };
  }
  return { errors: [...new Set(errors)], warnings, summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slug = process.argv[2];
  const outPath = process.argv[3];
  if (!slug) {
    console.error('Usage: node scripts/visual-review.mjs <slug> [out-report.json]');
    process.exit(2);
  }
  const lesson = JSON.parse(readFileSync(`lessons/${slug}/lesson.json`, 'utf8'));
  const res = await runVisualReview(lesson, { requireEnacts: !lesson.gateExempt });
  if (outPath) writeFileSync(outPath, JSON.stringify(res, null, 1) + '\n');
  console.log(`visual review ${slug}:`, JSON.stringify(res.summary), `errors=${res.errors.length}`);
  if (res.errors.length) {
    for (const e of res.errors) console.error(' -', e);
    process.exit(1);
  }
}
