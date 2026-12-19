import {ENTRANCES, EXITS, ACCENTS, STEADY_CAPABLE} from '../engine/round6-motion.mjs';
import {TRANSITIONS} from '../engine/round6-transitions.mjs';
const BANNED_SELF_CENSOR_RE = /\b(keep(?:\s+it)?\s+simple|static\s+for\s+now|easy\s+version|simpler\s+version|too\s+hard\s+to\s+animate|skip\s+for\s+now|placeholder\s+visual|downgrade\s+this)\b/i;

const words = (value) => String(value ?? '').toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? [];
const hasWord = (narration, word, nth = 1) => typeof word === 'string' && words(word).length === 1 && words(narration).filter(w => w.replace('’', "'") === words(word)[0].replace('’', "'")).length >= nth;
const limited = /\b(simple|keep minimal)\b/i;

export function validateBeatPlan(bp) {
  const errors = [];
  const uses = new Map(), sceneChanges = [];
  let previous, boundaryCount = 0;
  for (const beat of bp.beats) {
    const fail = (why) => errors.push(`${beat.id}: ${why}`);
    const plan = beat.plan;
    if (!plan) {fail('v2 beat needs a detailed plan'); previous = undefined; continue;}
    const blob = JSON.stringify(plan);
    if (limited.test(blob) || BANNED_SELF_CENSOR_RE.test(blob)) fail('rewrite limiting plan language');
    const elementIds = new Set();
    const seenEntrances = new Set(), seenMoves = new Map();
    for (const el of plan.elements) {
      if (elementIds.has(el.id)) fail(`duplicate element ${el.id}`);
      elementIds.add(el.id);
      if (el.entrance !== 'carry' && !Object.hasOwn(ENTRANCES,el.entrance)) fail(`unknown entrance ${el.entrance}`);
      if (el.exit !== 'carry' && !Object.hasOwn(EXITS,el.exit)) fail(`unknown exit ${el.exit}`);
      if (el.motion !== 'hold' && !Object.hasOwn(ACCENTS,el.motion)) fail(`unknown motion ${el.motion}`);
      if (el.type === 'equation' && ([el.entrance,el.exit].some(m=>m !== 'carry' && !STEADY_CAPABLE.has(m)) || el.motion !== 'hold')) fail('working equations require readable movement and a steady hold');
      if (!hasWord(beat.narration, el.trigger.word, el.trigger.nth)) fail(`${el.id} trigger is not a valid word occurrence in narration`);
      if (el.entrance !== 'carry') seenEntrances.add(el.entrance);
      for (const move of [el.entrance, el.exit, el.motion]) {
        if (!['carry','hold'].includes(move)) seenMoves.set(move,(seenMoves.get(move) ?? 0)+1);
      }
    }
    for (const [move, occurrences] of seenMoves) {
      const count = (uses.get(move) ?? 0) + occurrences;
      if (count > 2 && !plan.motifs?.[move]) fail(`move ${move} used more than twice without a deliberate motif explanation`);
      uses.set(move,count);
    }
    for (const fx of plan.sfx) {
      if (fx.trigger.word && !hasWord(beat.narration, fx.trigger.word, fx.trigger.nth)) fail(`SFX ${fx.type} trigger is not a valid word occurrence`);
    }
    if (!plan.sfx.length && !plan.silenceReason) fail('silence must be intentional and explained');
    if (plan.sfx.length && plan.silenceReason) fail('use a silence reason only when no SFX are planned');
    const b = beat.boundary;
    const isFirst = !previous;
    if (!b || !['continuation','scene_change'].includes(b.type)) fail('boundary.type must be continuation or scene_change');
    for (const side of [beat.transitions.in, beat.transitions.out]) {
      if (!TRANSITIONS.includes(side.type)) fail(`unknown transition ${side.type}`);
      if (/^(cut|fade)$/i.test(side.type) && side.motivation.trim().length < 20) fail(`${side.type} requires an explicit editorial reason`);
    }
    if (b?.type === 'continuation') {
      if (isFirst) fail('the opening beat cannot be a continuation');
      if (beat.transitions.in.type !== 'none' || previous?.out !== 'none') fail('a continuation boundary takes no transition: both the preceding out and this in must be "none"');
      if ((b.carries ?? '').trim().length < 12) fail('a continuation must name what stays on screen in boundary.carries');
    } else if (b?.type === 'scene_change') {
      if (beat.transitions.in.type === 'none') fail('a scene_change needs a named transition');
      if ((b.reason ?? '').trim().length < 12) fail('a scene_change needs a written reason: what idea does the transition carry?');
      if (!isFirst) sceneChanges.push(beat.transitions.in.type);
    }
    if (previous) {
      if (previous.out !== beat.transitions.in.type) fail(`transition in must agree with preceding transition out (${previous.out})`);
      boundaryCount++;
      for (const entrance of seenEntrances) if (previous.entrances.has(entrance)) fail(`consecutive beats share entrance ${entrance}`);
    }
    previous = {out:beat.transitions.out.type,entrances:seenEntrances};
  }
  const counts = new Map();
  sceneChanges.forEach((t,i) => {
    counts.set(t,(counts.get(t) ?? 0)+1);
    if (i && sceneChanges[i-1] === t) errors.push(`consecutive scene changes share transition ${t}`);
  });
  for (const [t,n] of counts) if (n > 2) errors.push(`transition ${t} is used ${n} times among scene changes (max 2)`);
  if (boundaryCount >= 4 && sceneChanges.length / boundaryCount > 0.5) errors.push(`${sceneChanges.length} of ${boundaryCount} boundaries are scene changes: most boundaries should be continuations (transitions mark real scene changes only)`);
  return errors;
}
