// G6: freshness gate. The lesson shapes the visual, never the other way round.
// 1) every concept needs a scene.metaphor {id, why_this_visual} designed for this lesson
// 2) a scene whose hero visual (kind + prop/gen + props) or metaphor id matches one from the previous five lessons
//    (lessons/HISTORY.json, build order) fails unless it carries metaphor.reuse_reason
// Brand shell (canvas, type, tokens, chapter tag, pointers) is shared and never compared.
import {readFileSync, existsSync} from 'node:fs';

export const HERO_KINDS = new Set(['story', 'graph', 'geometry', 'numberLine', 'diagram', 'swap', 'visual', 'scene3d']);
const NOISE = new Set(['cue', 'pos', 'start', 'delay', 'seconds', 'preset', 'entrance', 'exit', 'impact', 'sfx', 'keys', 'init', 'steady',
  'keepBright', 'carryId', 'at', 'noShake', 'park', 'color', 'reverse', 'pop', 'carry', 'sourceRow']);
export const WINDOW = 5;

const canon = (v) => Array.isArray(v) ? v.map(canon)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v;

export function heroSignature(scene) {
  const heroes = (scene.actions ?? []).filter((a) => HERO_KINDS.has(a.kind)).map((a) => {
    const body = Object.fromEntries(Object.entries(a).filter(([k]) => !NOISE.has(k)));
    return JSON.stringify(canon(body));
  }).sort();
  return heroes.length ? heroes.join('|') : '';
}

export function lessonFingerprints(lesson) {
  const out = {sigs: new Set(), ids: new Set()};
  for (const scenes of Object.values(lesson.formats ?? {})) for (const s of scenes) {
    const sig = heroSignature(s);
    if (sig) out.sigs.add(sig);
    if (s.metaphor?.id) out.ids.add(s.metaphor.id.trim().toLowerCase());
  }
  return out;
}

export function freshnessCheck({lesson, previous = []}) {
  const errors = [];
  const seen = previous.slice(-WINDOW).map((p) => ({slug: p.slug, fp: lessonFingerprints(p.lesson)}));
  const concepts = new Map();
  for (const [fmt, scenes] of Object.entries(lesson.formats ?? {})) for (const s of scenes) {
    const tag = `${fmt}/${s.heading}`;
    if (s.concept) {
      const c = concepts.get(s.concept) ?? {ok: false, where: tag};
      if (s.metaphor?.id && s.metaphor?.why_this_visual) c.ok = true;
      concepts.set(s.concept, c);
    }
    const sig = heroSignature(s), id = s.metaphor?.id?.trim().toLowerCase();
    const reason = (s.metaphor?.reuse_reason ?? '').trim();
    for (const p of seen) {
      const sameSig = sig && p.fp.sigs.has(sig), sameId = id && p.fp.ids.has(id);
      if ((sameSig || sameId) && !reason)
        errors.push(`Stale visual: scene "${tag}" ${sameId ? `metaphor "${id}"` : 'hero visual'} matches lesson "${p.slug}" with no metaphor.reuse_reason; design a new visual for this idea, or justify the carry-over`);
    }
    if (reason && !sig && !id) errors.push(`reuse_reason without a visual in "${tag}"`);
  }
  for (const [name, c] of concepts) if (!c.ok)
    errors.push(`Concept "${name}" has no unique_visual_metaphor: add scene.metaphor {id, why_this_visual} (first seen in ${c.where})`);
  return errors;
}

// previous five lessons from lessons/HISTORY.json (array of slugs in build order); the lesson itself and later entries are ignored
export function loadPrevious(slug, root = 'lessons') {
  const f = `${root}/HISTORY.json`;
  if (!existsSync(f)) return [];
  const hist = JSON.parse(readFileSync(f, 'utf8'));
  const at = hist.indexOf(slug);
  const before = (at < 0 ? hist : hist.slice(0, at)).filter((s) => existsSync(`${root}/${s}/lesson.json`));
  return before.slice(-WINDOW).map((s) => ({slug: s, lesson: JSON.parse(readFileSync(`${root}/${s}/lesson.json`, 'utf8'))}));
}
