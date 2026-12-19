import Ajv from 'ajv';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { glyphs } from '../engine/strokes.mjs';
import { mathSvg } from './math.mjs';
import { wordsOf } from './script-gate.mjs';
import { freshnessCheck, loadPrevious } from './freshness-check.mjs';
import { checkImmersion } from './immersion-check.mjs';
import { ARCHIVED_ROUND7_SLUGS, checkLessonForRound7Refs } from './round7-guard.mjs';

const schema = JSON.parse(readFileSync('lessons/lesson.schema.json', 'utf8'));
const validate = new Ajv({ allErrors: true, strictRequired: false }).compile(schema);

export function validateLesson(lesson, slug) {
  if (slug && !ARCHIVED_ROUND7_SLUGS.has(slug)) {
    const r7Errs = checkLessonForRound7Refs(lesson, slug);
    if (r7Errs.length) throw Error(`Round 7 regression guard failed:\n- ${r7Errs.join("\n- ")}`);
  }
  if (lesson.ttsModel && !/^(s3-pro-free|gemini-)/.test(lesson.ttsModel)) {
    throw Error(`Allowed TTS model is s3-pro-free (or legacy gemini-*), got: ${lesson.ttsModel}`);
  }
  const isLegacyFixture = Boolean(lesson.archivedPreRound3 || lesson.gateExempt || (lesson.syncVersion ?? 0) < 3 || /^gemini-/.test(lesson.ttsModel ?? ''));
  const forSchema = isLegacyFixture && lesson.voice === 'Charon' ? { ...lesson, voice: 'adrian' } : lesson;
  if (!validate(forSchema)) throw Error(JSON.stringify(validate.errors));
  if (slug && !lesson.gateExempt && !lesson.archivedPreRound3 && lesson.syncVersion >= 3) {
    const fe = freshnessCheck({ lesson, previous: loadPrevious(slug) });
    if (fe.length) throw Error(`Freshness gate failed:\n- ${fe.join('\n- ')}`);
    const ie = checkImmersion(lesson, { requireEnacts: true });
    if (ie.length) throw Error(`Immersion gate failed:\n- ${ie.join('\n- ')}`);
  }
  for (const [fmt, scenes] of Object.entries(lesson.formats)) {
    for (const scene of scenes) {
      if (scene.heading.length > (fmt === 'teaser' ? 30 : 48)) {
        throw Error(`Heading too long for the chapter tag (${fmt === 'teaser' ? 30 : 48} max): ${scene.heading}`);
      }
      if (scene.slate && (scene.actions?.length || scene.beats?.length)) {
        throw Error(`Slate scenes are silent and hold no actions: ${scene.heading}`);
      }
      const refs = scene.beats?.flatMap((b) => b.actions ?? []);
      if (refs && (refs.some((x) => x >= scene.actions.length) || new Set(refs).size !== refs.length)) {
        throw Error(`Invalid or duplicate beat/action reference: ${fmt}/${scene.heading}`);
      }
      for (const [index, a] of scene.actions.entries()) {
        if (a.kind === 'recap') {
          throw Error('recap / KEEP THIS card component is removed; convey takeaway in main visuals + narration');
        }
        if (a.carry && (a.kind !== 'equation' || !Number.isInteger(a.sourceRow) || a.sourceRow >= index || !['equation', 'math'].includes(scene.actions[a.sourceRow]?.kind))) {
          throw Error('Carry must come from an earlier equation row');
        }
        if (lesson.syncVersion >= 3) {
          if (!a.cue) throw Error(`syncVersion 3: action ${index} in "${scene.heading}" needs a word-bound cue`);
          if (a.start !== undefined || a.at !== undefined) throw Error(`syncVersion 3: hand-typed start/at is not allowed (${scene.heading} action ${index})`);
          const owner = scene.beats?.find((b) => (b.actions ?? []).includes(index));
          if (!owner) throw Error(`syncVersion 3: action ${index} in "${scene.heading}" is not attached to a beat`);
          const hay = wordsOf(owner.text), needle = wordsOf(a.cue.word);
          let seen = 0;
          for (let k = 0; k + needle.length <= hay.length; k++) if (needle.every((w, j) => hay[k + j] === w)) seen++;
          if (seen < (a.cue.nth ?? 1)) throw Error(`Cue word "${a.cue.word}" (occurrence ${a.cue.nth ?? 1}) is not in its beat text, found ${seen} (${scene.heading})`);
          for (const [ki, k] of (a.keys ?? []).entries()) {
            const bt = scene.beats[k.cue.beat ?? scene.beats.indexOf(owner)]?.text;
            if (bt === undefined) throw Error(`Key ${ki} of action ${index} in "${scene.heading}" refers to a missing beat`);
            const hk = wordsOf(bt), nk = wordsOf(k.cue.word);
            let sk = 0;
            for (let q = 0; q + nk.length <= hk.length; q++) if (nk.every((w, j) => hk[q + j] === w)) sk++;
            if (sk < (k.cue.nth ?? 1)) throw Error(`Key ${ki} cue "${k.cue.word}" not found in its beat (${scene.heading})`);
          }
        } else if (a.start >= scene.seconds) {
          throw Error(`Action starts after scene: ${scene.heading}`);
        }
        if (a.kind === 'write') {
          const { width, strokes } = glyphs(a.text);
          if (!strokes.length || width > (fmt === 'teaser' ? 850 : 1400)) throw Error(`Writing exceeds safe readable width: ${a.text}`);
        }
        if (a.kind === 'math' || a.kind === 'equation') {
          const { view: [, , w, h] } = mathSvg(a.tex);
          if (!(w > 0 && h > 0 && w / h < 29)) throw Error(`Split wide equation: ${a.tex}`);
        }
        if (a.sfx && a.sfx !== 'none' && !existsSync(`public/sfx/${a.sfx}.wav`)) {
          throw Error(`Missing SFX: ${a.sfx}`);
        }
      }
    }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const slug of readdirSync('lessons', { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== 'smoke').map((e) => e.name)) {
    const root = `lessons/${slug}`;
    if (!existsSync(`${root}/lesson.json`) && existsSync(`${root}/SCRIPT.md`) && existsSync(`${root}/blueprint/CHUNKS.json`)) {
      const plan = JSON.parse(readFileSync(`${root}/blueprint/CHUNKS.json`, 'utf8'));
      if (plan.metadata?.version !== 2 || plan.metadata.slug !== slug || !plan.chunks?.length) throw Error(`Invalid authoring checkpoint: ${slug}`);
      console.log(`Draft blueprint checkpoint (no lesson.json): ${slug}`);
      continue;
    }
    if (ARCHIVED_ROUND7_SLUGS.has(slug)) {
      console.log(`[archived-round7] Skipping removed-style schema check for ${slug}`);
      continue;
    }
    validateLesson(JSON.parse(readFileSync(`${root}/lesson.json`, 'utf8')), slug);
    console.log(`Validated ${slug}`);
  }
}
