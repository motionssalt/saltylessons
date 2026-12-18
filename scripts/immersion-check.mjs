// G5b: automated immersion check.
// 1) Every cue/action in round-3 lessons (syncVersion >= 3) carries `enacts` describing the concrete visual change on screen.
// 2) Reads each spoken beat for visual claims (zoom/scale, 3D/rotate/slice, balance/move/compare/grow) and fails if
//    no real animated mechanism (camera zoomFocus, graph2 zoom keys, scene3d orbit/cut/vectors, story/visual/swap/carry) backs it.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ZOOM_RE = /\b(zoom(?:s|ed|ing)?|magnif(?:y|ies|ying)|microscop\w*|flatten(?:s|ed|ing)?|straight line|straighten(?:s|ed|ing)?)\b/i;
const THREED_RE = /\b(3d|three[- ]dimensional|cross[- ]?section(?:s)?|orbit(?:s|ed|ing)?|paraboloid|saddle|torus|prism|cone|cylinder|sphere|cube)\b/i;
const SLICE_RE = /\bslice(?:s|d|ing)?\b/i;
const ROTATE_RE = /\b(rotat(?:e|es|ed|ing)|spin(?:s|ning)?|turn(?:s|ed|ing)? around|swing(?:s|ing)?)\b/i;
const DYNAMIC_RE = /\b(tilt(?:s|ed|ing)?|balanc(?:e|es|ed|ing)|weigh(?:s|ed|ing)?|walk(?:s|ed|ing)?|driv(?:e|es|ing)|rewind(?:s|ed|ing)?|tick(?:s|ed|ing)?|slide(?:s|ing)?|swap(?:s|ped|ping)?|divid(?:e|es|ing)|split(?:s|ting)?|shad(?:e|es|ed|ing)|grow(?:s|ing)?|shrink(?:s|ing)?|stretch(?:es|ed|ing)?)\b/i;

function actionHasZoom(a, scene) {
  const cam = typeof scene.camera === 'object' ? scene.camera?.mode : scene.camera;
  if (['zoomFocus', 'pushIn', 'zoomThrough'].includes(cam)) return true;
  if (scene.transition === 'zoomThrough') return true;
  if (a.kind === 'visual' && a.gen === 'graph2' && (a.keys ?? []).some((k) => k.set && ('zoom' in k.set))) return true;
  if (a.kind === 'scene3d' && (a.keys ?? []).some((k) => k.set && ('camDist' in k.set))) return true;
  return false;
}

function actionIs3D(a) {
  return a.kind === 'scene3d';
}

function actionHasDynamicMotion(a, scene) {
  if (['story', 'swap', 'visual', 'scene3d', 'kinetic', 'countdown', 'numberLine', 'graph', 'arrow', 'pointer', 'circle', 'cross', 'cancel', 'underline', 'highlight', 'diagram'].includes(a.kind)) {
    if (a.kind === 'visual') return (a.keys?.length ?? 0) > 0 || a.init != null;
    return true;
  }
  if (a.carryId || (a.keys?.length ?? 0) > 0) return true;
  if (a.preset && a.preset !== 'settle') return true;
  const cam = typeof scene.camera === 'object' ? scene.camera?.mode : scene.camera;
  return Boolean(cam && cam !== 'static');
}

export function checkImmersion(lesson, { requireEnacts = false } = {}) {
  const errors = [];
  const mustEnact = requireEnacts || (lesson.syncVersion >= 3 && !lesson.gateExempt && !lesson.archivedPreRound3);

  for (const [fmt, scenes] of Object.entries(lesson.formats ?? {})) {
    for (let si = 0; si < scenes.length; si++) {
      const scene = scenes[si];
      if (scene.slate) continue;
      const tag = `${fmt}/scene-${si} ("${scene.heading}")`;

      for (let ai = 0; ai < (scene.actions ?? []).length; ai++) {
        const a = scene.actions[ai];
        if (mustEnact && (typeof a.enacts !== 'string' || a.enacts.trim().length < 4)) {
          errors.push(`${tag} action ${ai} (${a.kind}): missing "enacts" describing what visual motion/transformation appears on screen`);
        }
      }

      const beats = scene.beats ?? (scene.narration ? [{ text: scene.narration, actions: (scene.actions ?? []).map((_, i) => i) }] : []);
      for (let bi = 0; bi < beats.length; bi++) {
        const b = beats[bi];
        const linked = (b.actions ?? []).map((idx) => scene.actions?.[idx]).filter(Boolean);
        const allScene = scene.actions ?? [];
        const pool = linked.length ? linked : allScene;
        const txt = b.text ?? '';

        if (ZOOM_RE.test(txt) && !pool.some((a) => actionHasZoom(a, scene)) && !allScene.some((a) => actionHasZoom(a, scene))) {
          errors.push(`${tag} beat ${bi}: narration claims zoom/scale ("${txt.match(ZOOM_RE)[0]}") without real scale zoom (camera.zoomFocus, graph2 zoom keys, or scene3d camDist)`);
        }
        if (THREED_RE.test(txt) && !allScene.some(actionIs3D)) {
          errors.push(`${tag} beat ${bi}: narration claims 3D/cross-section ("${txt.match(THREED_RE)[0]}") without a kind="scene3d" action`);
        }
        if (SLICE_RE.test(txt) && !allScene.some((a) => actionIs3D(a) || (a.kind === 'visual' && a.gen === 'fractionbar'))) {
          errors.push(`${tag} beat ${bi}: narration claims slicing ("${txt.match(SLICE_RE)[0]}") without scene3d slice or animated fractionbar`);
        }
        if (ROTATE_RE.test(txt)) {
          const okRot = allScene.some((a) =>
            (a.kind === 'scene3d' && ((a.keys ?? []).some((k) => k.set && ('orbitDeg' in k.set || 'spinDeg' in k.set || 'elevDeg' in k.set)))) ||
            (a.kind === 'visual' && ['turn', 'matrixwarp'].includes(a.gen)) ||
            a.kind === 'story' ||
            a.kind === 'swap'
          );
          if (!okRot) {
            errors.push(`${tag} beat ${bi}: narration claims rotation/turn ("${txt.match(ROTATE_RE)[0]}") without animated turn/orbit/spin visual`);
          }
        }
        if (DYNAMIC_RE.test(txt) && !pool.some((a) => actionHasDynamicMotion(a, scene))) {
          errors.push(`${tag} beat ${bi}: narration claims motion/comparison ("${txt.match(DYNAMIC_RE)[0]}") backed only by static elements`);
        }
      }
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slug = process.argv[2];
  if (!slug) {
    console.error('Usage: node scripts/immersion-check.mjs <slug>');
    process.exit(2);
  }
  const lesson = JSON.parse(readFileSync(`lessons/${slug}/lesson.json`, 'utf8'));
  const errs = checkImmersion(lesson, { requireEnacts: true });
  console.log(`immersion ${slug}: ${errs.length} errors`);
  if (errs.length) {
    for (const e of errs) console.error(' -', e);
    process.exit(1);
  }
}
