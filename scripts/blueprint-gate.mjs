// Fix Round 5 (B1-B3): Expressive Blueprint validation, no-excuses substitution budget,
// git commit-order enforcement, blueprint-vs-lesson coverage checks, and BLUEPRINT_REPORT.md verification.
import Ajv from 'ajv';
import {reviewChunks} from './chunk-review.mjs';
import { validateBeatPlan } from './beat-plan.mjs';
import { assembleChunks, verifyChunkHistory } from './chunk-blueprint.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const PRE_ROUND_5_LEGACY_SLUGS = new Set([
  'benchmark',
  'benchmark-3',
  'benchmark-3-v2',
  'differential-equations',
  'differentiation',
  'equation-demo',
  'fish-3m-sample',
  'kinetic-demo',
  'library-demo',
  'motion-demo',
  'motion-immersion-demo',
  'negative-times-negative',
  'negative-times-negative-v2',
  'slope-rate-of-change',
  'smoke',
  'sync-test',
  'voice-catalogue-test',
  'voice-sample',
  'your-youre',
  'your-youre-v2',
]);

export const BANNED_SELF_CENSOR_RE =
  /\b(keep(?:\s+it)?\s+simple|static\s+for\s+now|easy\s+version|simpler\s+version|too\s+hard\s+to\s+animate|skip\s+for\s+now|placeholder\s+visual|just\s+leave\s+it\s+static|downgrade\s+this)\b/i;

export const BANNED_CARD_RE = /\b(keep\s+this\s+card|recap\s+card)\b/i;

const CAMERA_NARRATION_RE =
  /\b(zoom(?:s|ed|ing)?\s+(?:in|into|out|back|closer)|pull(?:s|ed|ing)?\s+back|pan(?:s|ned|ning)?|tilt(?:s|ed|ing)?|orbit(?:s|ed|ing)?|dive(?:s|d|ing)?\s+(?:in|into)|fly\s+through|step\s+closer|look\s+closer|closer\s+look)\b/i;

const SPATIAL_3D_RE =
  /\b(3d|three[- ]dimensional|volume|cross[- ]section|slice\s+(?:through|the)|cone|sphere|cube|torus|paraboloid|saddle|prism|surface\s+in\s+space|in\s+space|eigenvector|eigenvalue|rotate\s+in\s+space|tilted\s+plane)\b/i;

const ROUND_5_BLUEPRINT_SLUGS = new Set(["eigen-directions", "simile-metaphor-spark", "factorization-from-scratch"]);
const SCHEMA_PATH = new URL('../lessons/blueprint.schema.json', import.meta.url);
const blueprintSchema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8'));
const validateBpSchema = new Ajv({ allErrors: true, strictRequired: false }).compile(blueprintSchema);

export function requiresBlueprint(slug, lesson) {
  if (!slug || slug === 'smoke' || lesson?.gateExempt || lesson?.archivedPreRound3) return false;
  if ((lesson?.blueprintVersion ?? 0) >= 1) return true;
  return !PRE_ROUND_5_LEGACY_SLUGS.has(slug);
}

export function blueprintPaths(slug, format, baseDir = 'lessons') {
  const root = join(baseDir, slug);
  if (format === 'teaser') {
    return {
      md: join(root, 'BLUEPRINT.teaser.md'),
      json: join(root, 'blueprint.teaser.json'),
      deviations: join(root, 'deviations.json'),
      report: join('reports', slug, 'BLUEPRINT_REPORT.md'),
    };
  }
  return {
    md: join(root, 'BLUEPRINT.md'),
    json: join(root, 'blueprint.json'),
    deviations: join(root, 'deviations.json'),
    report: join('reports', slug, 'BLUEPRINT_REPORT.md'),
  };
}

export function validateBlueprint(bp, mdText, { format = 'long' } = {}) {
  const errors = [];
  const warnings = [];

  if (!mdText || mdText.trim().length < 200) {
    errors.push(`BLUEPRINT${format === 'teaser' ? '.teaser' : ''}.md is missing or too short (< 200 chars)`);
  } else {
    const lowMd = mdText.toLowerCase();
    if (!lowMd.includes('imagination rule')) {
      errors.push(`BLUEPRINT${format === 'teaser' ? '.teaser' : ''}.md must include the "Imagination Rule" header`);
    }
    if (!/no regard for difficulty|without considering.*difficulty|do not consider how hard/i.test(mdText)) {
      errors.push(`BLUEPRINT${format === 'teaser' ? '.teaser' : ''}.md Imagination Rule must state that difficulty never limits planning`);
    }
  }

  if (!bp || typeof bp !== 'object') {
    errors.push('blueprint JSON is missing or not an object');
    return { errors, warnings };
  }
  if (!validateBpSchema(bp)) {
    for (const err of validateBpSchema.errors ?? []) {
      errors.push(`blueprint schema ${err.instancePath || '/'}: ${err.message}`);
    }
    return { errors, warnings };
  }

  if (bp.version === 2) errors.push(...validateBeatPlan(bp));

  if (bp.format !== format) {
    errors.push(`blueprint format mismatch: expected "${format}", got "${bp.format}"`);
  }
  const expectedAspect = format === 'teaser' ? '1080x1920' : '1920x1080';
  if (bp.aspect !== expectedAspect) {
    errors.push(`blueprint aspect mismatch for ${format}: expected "${expectedAspect}", got "${bp.aspect}"`);
  }
  if (format === 'teaser' && !bp.verticalLayout) {
    errors.push('teaser blueprint must include verticalLayout notes describing vertical 1080x1920 staging');
  }

  const seenIds = new Set();
  const concepts = new Map();
  const allCameraMoves = new Set();
  const cameraMoveCounts = new Map();
  const allMotionTechs = new Set();
  const allEmotions = new Set();
  let hasAny3d = false;
  let mentionsSpatial3d = false;

  for (const beat of bp.beats) {
    if (seenIds.has(beat.id)) errors.push(`duplicate beat ID: ${beat.id}`);
    seenIds.add(beat.id);

    // Check banned self-censoring and banned recap card phrases strictly inside beat content (not the rule header)
    const beatBlob = JSON.stringify({
      visuals: beat.visuals,
      camera: beat.camera,
      motion: beat.motion,
      threeD: beat.threeD,
      transitions: beat.transitions,
      wowFactor: beat.wowFactor,
    });
    const censorMatch = beatBlob.match(BANNED_SELF_CENSOR_RE);
    if (censorMatch) {
      errors.push(`${beat.id}: contains self-censoring phrase "${censorMatch[0]}" — rewrite with full expressive ambition`);
    }
    const cardMatch = beatBlob.match(BANNED_CARD_RE);
    if (cardMatch) {
      errors.push(`${beat.id}: contains banned card phrase "${cardMatch[0]}" (KEEP THIS / recap cards are removed)`);
    }

    // Track concepts and signature moments
    if (!concepts.has(beat.concept)) concepts.set(beat.concept, { total: 0, signatures: 0 });
    const cInfo = concepts.get(beat.concept);
    cInfo.total++;
    if (beat.signatureMoment && String(beat.wowFactor || '').trim().length >= 15) cInfo.signatures++;

    // Narration-enacted camera/motion check
    if (CAMERA_NARRATION_RE.test(beat.narration)) {
      const onlyStatic = beat.camera.moves.every((m) => m === 'static');
      if (onlyStatic && !beat.threeD) {
        errors.push(`${beat.id}: narration implies camera movement ("${beat.narration.match(CAMERA_NARRATION_RE)[0]}"), but camera.moves is static`);
      }
    }

    if (SPATIAL_3D_RE.test(`${beat.narration} ${beat.concept}`)) mentionsSpatial3d = true;
    if (beat.threeD) hasAny3d = true;

    for (const m of beat.camera.moves) {
      allCameraMoves.add(m);
      cameraMoveCounts.set(m, (cameraMoveCounts.get(m) ?? 0) + 1);
    }
    for (const t of beat.motion.techniques) allMotionTechs.add(t);
    allEmotions.add(beat.emotion);

    if (beat.status === 'substituted' && !beat.deviationRef) {
      errors.push(`${beat.id}: status is "substituted" but deviationRef is missing`);
    }
  }

  // Every concept must have at least one signature visual moment
  for (const [concept, info] of concepts.entries()) {
    if (info.signatures < 1) {
      errors.push(`concept "${concept}" has no signature visual moment (mark a beat signatureMoment: true with wowFactor >= 15 chars)`);
    }
  }

  // Variety checks for blueprints with >= 5 beats
  if (bp.beats.length >= 5) {
    if (allCameraMoves.size < 3) {
      warnings.push(`camera variety too low: found ${allCameraMoves.size} distinct camera moves (${[...allCameraMoves].join(', ')}), need >= 3`);
    }
    if (allMotionTechs.size < 3) {
      warnings.push(`motion variety too low: found ${allMotionTechs.size} distinct motion techniques (${[...allMotionTechs].join(', ')}), need >= 3`);
    }
    if (allEmotions.size < 2) {
      warnings.push(`emotion/energy variety too low: found only "${[...allEmotions].join(', ')}", need >= 2`);
    }
    for (const [move, cnt] of cameraMoveCounts.entries()) {
      const share = cnt / bp.beats.length;
      if (share > 0.65 && move !== 'follow') {
        warnings.push(`camera move "${move}" is overused (${cnt}/${bp.beats.length} beats = ${Math.round(share * 100)}%, max 65%)`);
      }
    }
  }

  if (bp.round >= 7) {
    const bgBeats = bp.beats.filter((b) => Boolean(b.background)).length;
    const fmBeats = bp.beats.filter((b) => Boolean(b.focusMoment)).length;
    if (bgBeats < 1) {
      errors.push('Round 7 blueprint requires a background plan (at least one beat must specify background)');
    }
    if (fmBeats < 1) {
      errors.push('Round 7 blueprint requires focus moments (at least one beat must specify focusMoment)');
    } else if (fmBeats < 5 && bp.beats.length >= 12) {
      warnings.push(`Round 7 blueprint has only ${fmBeats} focus moments (aim for >= 5 across a full lesson)`);
    }
  }
  if (mentionsSpatial3d && !hasAny3d) {
    errors.push('blueprint mentions 3D/spatial geometry concepts, but no beat specifies a threeD moment with why3dBeats2d');
  }

  return { errors, warnings };
}

export function validateDeviations(deviationsObj, bp) {
  const errors = [];
  const entries = Array.isArray(deviationsObj?.deviations) ? deviationsObj.deviations : [];
  const byBeat = new Map();
  for (const d of entries) {
    if (!d || typeof d !== 'object') {
      errors.push('deviation entry must be an object');
      continue;
    }
    if (!d.beatId || !/^[BT][0-9]{3}$/.test(d.beatId)) {
      errors.push(`deviation missing valid beatId: ${JSON.stringify(d.beatId)}`);
      continue;
    }
    if (!d.blueprintSaid || String(d.blueprintSaid).trim().length < 10) {
      errors.push(`deviation ${d.beatId}: blueprintSaid must be >= 10 chars`);
    }
    if (!d.builtInstead || String(d.builtInstead).trim().length < 10) {
      errors.push(`deviation ${d.beatId}: builtInstead must be >= 10 chars`);
    }
    if (!Array.isArray(d.whatWasTried) || d.whatWasTried.length < 1 || d.whatWasTried.some((x) => String(x).trim().length < 15)) {
      errors.push(`deviation ${d.beatId}: whatWasTried must list concrete attempts (>= 15 chars each)`);
    }
    if (!d.whyItFailed || String(d.whyItFailed).trim().length < 12) {
      errors.push(`deviation ${d.beatId}: whyItFailed must be >= 12 chars`);
    }
    if (!d.whySubstituteKeepsIntent || String(d.whySubstituteKeepsIntent).trim().length < 12) {
      errors.push(`deviation ${d.beatId}: whySubstituteKeepsIntent must be >= 12 chars`);
    }
    if (!d.findingsRef || String(d.findingsRef).trim().length < 8) {
      errors.push(`deviation ${d.beatId}: findingsRef must point to logged attempt in docs/FINDINGS.md`);
    }
    byBeat.set(d.beatId, d);
  }

  for (const beat of bp?.beats ?? []) {
    if (beat.status === 'substituted') {
      const dev = byBeat.get(beat.id);
      if (!dev) {
        errors.push(`substituted beat ${beat.id} has no matching entry in deviations.json`);
      } else if (beat.complexity === 'extreme') {
        if (!Array.isArray(dev.whatWasTried) || dev.whatWasTried.length < 2 || dev.whatWasTried.some((x) => String(x).trim().length < 25)) {
          errors.push(`extreme-complexity beat ${beat.id} cannot be substituted without >= 2 serious logged attempts (>= 25 chars each) in deviations.json`);
        }
      }
    }
  }
  return { errors, byBeat };
}

export function checkSubstitutionBudget(bp, deviationsObj) {
  const errors = [];
  const total = bp?.beats?.length ?? 0;
  if (!total) return { errors: ['blueprint has no beats'], substitutedCount: 0, total: 0, ratio: 0 };
  const substituted = bp.beats.filter((b) => b.status === 'substituted');
  const ratio = substituted.length / total;
  if (ratio > 0.1) {
    errors.push(
      `substitution budget exceeded: ${substituted.length}/${total} beats (${(ratio * 100).toFixed(1)}%) are substituted (max 10%)`,
    );
  }
  const { errors: devErrs } = validateDeviations(deviationsObj, bp);
  errors.push(...devErrs);
  return { errors, substitutedCount: substituted.length, total, ratio };
}

export function checkBuildStatuses(bp, { requireComplete = true } = {}) {
  const errors = [];
  const counts = { planned: 0, built: 0, verified: 0, substituted: 0 };
  for (const beat of bp?.beats ?? []) {
    counts[beat.status] = (counts[beat.status] ?? 0) + 1;
    if (requireComplete && beat.status === 'planned') {
      errors.push(`${beat.id} is still "planned" — every beat must be built, verified, or properly substituted before final render`);
    }
  }
  return { errors, counts };
}

function findMappedScenesForBeat(beat, scenes) {
  const matched = [];
  scenes.forEach((s, si) => {
    const sceneIds = s.beatIds ?? [];
    const beatObjIds = (s.beats ?? []).flatMap((b) => b.beatIds ?? []);
    const actionIds = (s.actions ?? []).map((a) => a.beatId).filter(Boolean);
    const matchesTag = sceneIds.includes(beat.id) || beatObjIds.includes(beat.id) || actionIds.includes(beat.id);
    const matchesIdx = Number.isInteger(beat.sceneIndex) && beat.sceneIndex === si && !matchesTag;
    if (matchesTag || (matchesIdx && scenes.length > si)) {
      matched.push({ scene: s, index: si, tagged: matchesTag });
    }
  });
  return matched;
}

const sceneBeatIds = (scene) => [...new Set([...(scene.beatIds ?? []), ...(scene.beats ?? []).flatMap((b) => b.beatIds ?? []), ...(scene.actions ?? []).map((a) => a.beatId).filter(Boolean)])];
// Built-timeline boundary check: a continuation keeps every working element on screen and takes no
// transition; a scene_change must really replace something. Kinetic captions are transient overlays.
export function checkBoundaries(bp, lesson, format = 'long') {
  const errors = [];
  const scenes = lesson?.formats?.[format] ?? [];
  if (bp.version !== 2) return errors;
  const byId = new Map(bp.beats.map((b) => [b.id, b]));
  const kinds = (scene) => (scene.actions ?? []).map((a, k) => ({ key: a.carryId ?? `s:${scene.heading}:${k}`, transient: a.kind === 'kinetic' }));
  const ownerScene = new Map();
  scenes.forEach((sc, i) => sceneBeatIds(sc).forEach((id) => { if (!ownerScene.has(id)) ownerScene.set(id, i); }));
  for (const beat of bp.beats) {
    const i = ownerScene.get(beat.id);
    if (i === undefined) continue;
    const scene = scenes[i];
    const first = sceneBeatIds(scene)[0] === beat.id;
    const type = beat.boundary?.type;
    if (!first) {
      if (type === 'scene_change') errors.push(`boundary: ${beat.id} is marked scene_change but shares scene ${i + 1} with an earlier beat, so no transition is built there`);
      continue;
    }
    if (i === 0) continue;
    const prev = scenes[i - 1];
    const prevEls = kinds(prev).filter((e) => !e.transient);
    const nextKeys = new Set(kinds(scene).map((e) => e.key));
    const carried = prevEls.filter((e) => nextKeys.has(e.key));
    const replaced = prevEls.length - carried.length;
    const prevKeys = new Set(prevEls.map((e) => e.key));
    const added = kinds(scene).filter((e) => !e.transient && !prevKeys.has(e.key)).length;
    const tIn = scene.transitionIn ?? scene.transition, tOut = prev.transitionOut ?? prev.transition;
    if (type === 'continuation') {
      if (replaced > 0) errors.push(`boundary: ${beat.id} is a continuation but ${replaced} of ${prevEls.length} on-screen elements of the previous scene are not carried (give them the same carryId or mark scene_change)`);
      if (tIn !== 'none' || tOut !== 'none') errors.push(`boundary: ${beat.id} is a continuation but the built scenes still carry a transition (out=${tOut}, in=${tIn}); both must be "none"`);
    } else if (type === 'scene_change') {
      if (prevEls.length && replaced === 0 && added === 0) errors.push(`boundary: ${beat.id} is a scene_change but the on-screen element set is unchanged; mark it continuation and drop the transition`);
      if (tIn !== beat.transitions?.in?.type || tOut !== beat.transitions?.in?.type) errors.push(`boundary: ${beat.id} built transition (out=${tOut}, in=${tIn}) differs from the blueprint (${beat.transitions?.in?.type})`);
    }
    if (type !== 'continuation' && prevEls.length >= 2 && replaced / prevEls.length > 0.5 && type !== 'scene_change') errors.push(`boundary: ${beat.id} replaces most elements and must be marked scene_change`);
  }
  return errors;
}

export function checkBlueprintCoverage(bp, lesson, format = 'long') {
  const errors = [];
  const scenes = lesson?.formats?.[format] ?? [];
  if (!scenes.length) return [`lesson.json has no scenes for format "${format}"`];

  const mappedCounts = { total: bp.beats.length, mapped: 0, cameraChecked: 0, threeDChecked: 0, sfxChecked: 0 };
  for (const beat of bp.beats) {
    const mapped = findMappedScenesForBeat(beat, scenes);
    if (!mapped.length) {
      errors.push(`coverage: beat ${beat.id} is not mapped to any scene/action in lesson.json (${format}) — add beatId/beatIds or sceneIndex`);
      continue;
    }
    mappedCounts.mapped++;

    const taggedActions = mapped.flatMap(({ scene }) =>
      (scene.actions ?? []).filter((a) => !a.beatId || a.beatId === beat.id),
    );
    const allActions = mapped.flatMap(({ scene }) => scene.actions ?? []);

    // Camera coverage: if beat specifies non-static camera move, verify scene has non-static camera OR keyframed zoom/3D orbit
    const wantsCamMove = beat.camera.moves.some((m) => m !== 'static');
    if (wantsCamMove && beat.status !== 'substituted') {
      const hasCam = mapped.some(({ scene }) => {
        const mode = typeof scene.camera === 'object' ? scene.camera?.mode : scene.camera;
        if (mode && mode !== 'static') return true;
        return (scene.actions ?? []).some((a) =>
          (a.keys ?? []).some((k) => {
            const set = k?.set ?? {};
            return 'zoom' in set || 'orbitDeg' in set || 'elevDeg' in set || 'camDist' in set || 'spinDeg' in set;
          }),
        );
      });
      const MODERN_CAMERA_MODES = new Set(['whipPan', 'dollyZoom', 'rackFocus', 'handheld', 'punchIn']);
      const plannedModern = beat.camera.moves.filter((m) => MODERN_CAMERA_MODES.has(m));
      const builtModes = new Set(mapped.map(({ scene }) => (typeof scene.camera === 'object' ? scene.camera?.mode : scene.camera)).filter(Boolean));
      const missingModern = plannedModern.filter((m) => !builtModes.has(m));
      if (!hasCam) {
        errors.push(`coverage: beat ${beat.id} plans camera move [${beat.camera.moves.join(', ')}] but mapped scene has static camera and no zoom/orbit keyframes`);
      } else if (missingModern.length) {
        errors.push(`coverage: beat ${beat.id} plans modern camera mode [${missingModern.join(', ')}] but mapped scene uses [${[...builtModes].join(', ') || 'none'}]`);
      } else {
        mappedCounts.cameraChecked++;
      }
    }

    // 3D coverage
    if (beat.threeD && beat.status !== 'substituted') {
      const has3d = allActions.some((a) => a.kind === 'scene3d');
      if (!has3d) {
        errors.push(`coverage: beat ${beat.id} plans 3D object "${beat.threeD.object}" but mapped scene has no scene3d action`);
      } else {
        mappedCounts.threeDChecked++;
      }
    }

    // SFX coverage
    if ((beat.sound?.sfx ?? []).length > 0 && beat.status !== 'substituted') {
      const hasSfx =
        mapped.some(({ scene }) => scene.sfx !== 'none') &&
        lesson.sfx !== 'none' &&
        (taggedActions.some((a) => (a.sfx && a.sfx !== 'none') || (a.keys ?? []).some((k) => k.sfx && k.sfx !== 'none')) ||
          (bp.version !== 2 && taggedActions.some((a) => !a.sfx && (['write','math','equation','cross','cancel','swap','pointer','arrow'].includes(a.kind) || a.impact || a.pop || a.color === 'rose'))));
      if (!hasSfx) {
        errors.push(`coverage: beat ${beat.id} plans SFX cue(s) but mapped scene/actions have audio disabled or no SFX`);
      } else {
        mappedCounts.sfxChecked++;
      }
    }
  }
  errors.push(...checkBoundaries(bp, lesson, format));
  return { errors, mappedCounts };
}

function firstAddTimestamp(relPath, repoRoot = '.') {
  try {
    const out = execFileSync(
      'git',
      ['-C', repoRoot, 'log', '--diff-filter=A', '--reverse', '--format=%ct:%H', '--', relPath],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
    if (!out) return null;
    const first = out.split(/\r?\n/)[0];
    const [tsStr, hash] = first.split(':');
    return { ts: Number(tsStr), hash };
  } catch {
    return null;
  }
}

export function checkBlueprintCommitOrder(slug, formats = ['long'], repoRoot = '.', baseDir = 'lessons') {
  const errors = [];
  try {
    const shallow = execFileSync('git', ['-C', repoRoot, 'rev-parse', '--is-shallow-repository'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    if (shallow === 'true') {
      errors.push('commit order: shallow git clone detected — fetch full history (fetch-depth: 0) before checking blueprint-before-lesson.json commit order');
      return { errors, skipped: false };
    }
  } catch { /* ignore when not a git repo */ }
  const lessonRel = join(baseDir, slug, 'lesson.json');
  const lessonAdd = firstAddTimestamp(lessonRel, repoRoot);
  if (!lessonAdd) return { errors, skipped: true };

  const firstTeaserAdd = () => {
    try {
      const out = execFileSync(
        'git',
        ['-C', repoRoot, 'log', '--reverse', '--format=%ct:%H', '-S', '"teaser"', '--', lessonRel],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      ).trim();
      for (const line of out.split('\n').filter(Boolean)) {
        const [tsStr, hash] = line.split(':');
        try {
          const blob = execFileSync('git', ['-C', repoRoot, 'show', `${hash}:${lessonRel}`], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
          });
          const parsed = JSON.parse(blob);
          if (Array.isArray(parsed?.formats?.teaser) && parsed.formats.teaser.length > 0) {
            return { ts: Number(tsStr), hash };
          }
        } catch { /* ignore unparseable history */ }
      }
      return null;
    } catch {
      return null;
    }
  };

  for (const fmt of formats) {
    const p = blueprintPaths(slug, fmt, baseDir);
    const mdAdd = firstAddTimestamp(p.md, repoRoot);
    const jsonAdd = firstAddTimestamp(p.json, repoRoot);
    if (!mdAdd) {
      errors.push(`commit order: ${p.md} has not been committed to git before ${lessonRel}`);
      continue;
    }
    if (!jsonAdd) {
      errors.push(`commit order: ${p.json} has not been committed to git before ${lessonRel}`);
      continue;
    }
    const targetAdd = fmt === 'teaser' ? firstTeaserAdd() : lessonAdd;
    if (!targetAdd) {
      // Teaser blueprint is already committed while teaser scenes are not yet committed to lesson.json.
      continue;
    }
    if (mdAdd.hash === targetAdd.hash || jsonAdd.hash === targetAdd.hash) {
      errors.push(`commit order: blueprint (${p.md}/${p.json}) and ${lessonRel} were added in the SAME commit — commit & push blueprint first`);
      continue;
    }
    // Verify blueprint commit is an ancestor of the commit introducing this format in lesson.json
    for (const [label, info] of [[p.md, mdAdd], [p.json, jsonAdd]]) {
      try {
        execFileSync('git', ['-C', repoRoot, 'merge-base', '--is-ancestor', info.hash, targetAdd.hash], { stdio: 'ignore' });
      } catch {
        errors.push(`commit order: ${label} (commit ${info.hash.slice(0, 7)}) does not precede ${lessonRel} (commit ${targetAdd.hash.slice(0, 7)}) in git history`);
      }
    }
  }
  return { errors, skipped: false };
}

export function checkBlueprintReport(slug, baseDir = 'lessons') {
  const reportPath = join('reports', slug, 'BLUEPRINT_REPORT.md');
  if (!existsSync(reportPath)) {
    return [`missing ${reportPath} — run draft review, compare frames against blueprint cold, and write BLUEPRINT_REPORT.md before final render`];
  }
  const text = readFileSync(reportPath, 'utf8');
  const errors = [];
  if (text.trim().length < 150) {
    errors.push(`${reportPath} is too brief (< 150 chars)`);
  }
  if (!/planned/i.test(text) || !/built/i.test(text) || !/substituted/i.test(text)) {
    errors.push(`${reportPath} must state counts of planned, built, and substituted beats`);
  }
  if (!/energy|stillness|motion/i.test(text)) {
    errors.push(`${reportPath} must include the Round 4 motion-energy summary`);
  }
  if (!/second[- ]look|cold/i.test(text)) {
    errors.push(`${reportPath} must include a second-look cold comparison against the blueprint`);
  }
  return errors;
}

export function blueprintGate(
  slug,
  formats,
  baseDir = 'lessons',
  { stage = 'final', repoRoot = '.', skipCommitOrder = false, skipReport = false } = {},
) {
  const errors = [];
  const summary = { slug, stage, formats: {} };
  const lessonPath = join(baseDir, slug, 'lesson.json');
  const lesson = existsSync(lessonPath) ? JSON.parse(readFileSync(lessonPath, 'utf8')) : null;
  const devPath = join(baseDir, slug, 'deviations.json');
  const deviations = existsSync(devPath) ? JSON.parse(readFileSync(devPath, 'utf8')) : { deviations: [] };

  for (const fmt of formats) {
    const p = blueprintPaths(slug, fmt, baseDir);
    if (!existsSync(p.md)) {
      errors.push(`missing ${p.md}`);
      continue;
    }
    if (!existsSync(p.json)) {
      errors.push(`missing ${p.json}`);
      continue;
    }
    const mdText = readFileSync(p.md, 'utf8');
    const rawJson = readFileSync(p.json, 'utf8');
    const bp = JSON.parse(rawJson);
    const legacy = PRE_ROUND_5_LEGACY_SLUGS.has(slug) || ROUND_5_BLUEPRINT_SLUGS.has(slug);
    if (!legacy && (bp?.version !== 2 || (lesson && lesson.blueprintVersion !== 2))) {
      errors.push(`${fmt}: new lessons require blueprint version 2 and reviewed chunks`);
      continue;
    }
    if (bp.version === 2 || lesson?.blueprintVersion >= 2) {
      try {
        const result = assembleChunks(baseDir, slug, fmt);
        if (result.md !== mdText || result.json !== rawJson) throw Error('assembled Markdown or JSON does not match the chunk sources and hashes');
        if (!skipCommitOrder) verifyChunkHistory(repoRoot, result.folder, result.sources);
      } catch (err) { errors.push(`${fmt} chunk gate: ${err.message}`); }
    }
    if (bp.version === 2 && stage === 'final' && !skipReport && lesson) {
      try { reviewChunks(baseDir,slug,fmt,lesson.formats?.[fmt] ?? [],{reports:join(repoRoot,'reports')}); } catch (err) {errors.push(`${fmt} chunk review: ${err.message}`);}
    }
    const bpRes = validateBlueprint(bp, mdText, { format: fmt });
    errors.push(...bpRes.errors);
    if (bpRes.errors.length) continue;

    if (stage === 'build' || stage === 'final') {
      const statusRes = checkBuildStatuses(bp, { requireComplete: stage === 'final' });
      errors.push(...statusRes.errors);
      const budgetRes = checkSubstitutionBudget(bp, deviations);
      errors.push(...budgetRes.errors);
      if (lesson) {
        const covRes = checkBlueprintCoverage(bp, lesson, fmt);
        if (Array.isArray(covRes)) errors.push(...covRes);
        else errors.push(...covRes.errors);
        summary.formats[fmt] = {
          beats: bp.beats.length,
          counts: statusRes.counts,
          substituted: budgetRes.substitutedCount,
          coverage: Array.isArray(covRes) ? null : covRes.mappedCounts,
        };
      } else {
        summary.formats[fmt] = { beats: bp.beats.length, counts: statusRes.counts, substituted: budgetRes.substitutedCount };
      }
    } else {
      summary.formats[fmt] = { beats: bp.beats.length };
    }
  }

  if ((stage === 'final' || stage === 'build') && !skipCommitOrder && existsSync(lessonPath)) {
    const orderRes = checkBlueprintCommitOrder(slug, formats, repoRoot, baseDir);
    errors.push(...orderRes.errors);
  }
  if (stage === 'final' && !skipReport) {
    errors.push(...checkBlueprintReport(slug, baseDir));
  }

  return { errors, summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith('--'));
  const fmtArg = args.find((a) => !a.startsWith('--') && a !== slug) ?? 'long';
  const stageFlag = args.find((a) => a.startsWith('--stage='))?.split('=')[1] ?? 'final';
  const skipCommitOrder = args.includes('--skip-commit-order');
  const skipReport = args.includes('--skip-report');

  if (!slug) {
    console.error('Usage: node scripts/blueprint-gate.mjs <slug> [long|teaser|both] [--stage=plan|build|final]');
    process.exit(2);
  }
  const formats = fmtArg === 'both' ? ['long', 'teaser'] : [fmtArg];
  const { errors, summary } = blueprintGate(slug, formats, 'lessons', { stage: stageFlag, skipCommitOrder, skipReport });
  if (errors.length) {
    console.error(`blueprint-gate FAILED (${slug}, stage=${stageFlag}):\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`blueprint-gate PASSED (${slug}, stage=${stageFlag}):`, JSON.stringify(summary));
}
