// G5 + K2: scene-level motion planning & automated "motion energy" report after TTS timing is known.
// Plans impact limiting, ambient focus pulses, kinetic word-time binding, cadence/stillness & clutter checks.
import { limitImpacts, planFocusPulses, cadenceCheck, gaps, CADENCE } from '../engine/presets.mjs';

const ORNAMENT = new Set(['underline', 'circle', 'highlight', 'arrow', 'pointer', 'cross']);
export const isImpact = (a) => Boolean(a.impact || a.pop || a.color === 'rose');

function normWord(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Aligns a kinetic action's tokens onto scene.alignment.words starting near a.start (within window).
 * Falls back cleanly to null (component staggers rhythmically from a.start) if alignment words are missing.
 */
export function resolveKineticWordTimes(action, alignedWords) {
  if (action.kind !== 'kinetic' || !Array.isArray(alignedWords) || !alignedWords.length) return null;
  const tokens = String(action.text ?? '').trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;

  const anchorT = action.start ?? 0;
  let searchFrom = 0;
  for (let i = 0; i < alignedWords.length; i++) {
    if ((alignedWords[i].start ?? 0) >= Math.max(0, anchorT - 0.8)) {
      searchFrom = i;
      break;
    }
  }

  const resolved = [];
  let cursor = searchFrom;
  let matched = 0;
  for (let ti = 0; ti < tokens.length; ti++) {
    const target = normWord(tokens[ti]);
    let found = -1;
    if (target) {
      const limit = Math.min(alignedWords.length, cursor + 8);
      for (let wi = cursor; wi < limit; wi++) {
        if (normWord(alignedWords[wi].word ?? alignedWords[wi].text) === target) {
          found = wi;
          break;
        }
      }
    }
    if (found >= 0) {
      resolved.push(Number(Math.max(0, (alignedWords[found].start ?? anchorT) - 0.04).toFixed(3)));
      cursor = found + 1;
      matched++;
    } else {
      const prev = resolved.length ? resolved[resolved.length - 1] : anchorT;
      resolved.push(Number((prev + 0.14).toFixed(3)));
    }
  }
  return matched >= 1 ? resolved : null;
}

export function planMotion(scenes) {
  const errors = [];
  const warnings = [];
  const report = {
    impactsKept: 0,
    impactsDropped: 0,
    pulses: 0,
    avgEnergyScore: 0,
    kineticWordsTotal: 0,
    longestStillnessSec: 0,
    targetSeconds: CADENCE.target,
    warnings,
    scenes: [],
  };

  let off = 0;
  const impacts = [];
  scenes.forEach((s, si) => {
    s.actions.forEach((a, ai) => {
      if (isImpact(a)) impacts.push({ t: off + (a.start ?? 0), si, ai });
    });
    off += s.seconds;
  });
  const { kept, dropped } = limitImpacts(impacts);
  // Round 7 (D2): do not silently strip shake from planned impacts.
  void dropped;
  report.impactsKept = kept.length;
  report.impactsDropped = dropped.length;

  scenes.forEach((s, si) => {
    const prevIds = new Set((scenes[si - 1]?.actions ?? []).map((a) => a.carryId).filter(Boolean));
    const nextIds = new Set((scenes[si + 1]?.actions ?? []).map((a) => a.carryId).filter(Boolean));
    const hasCarryIn = s.actions.some((a) => a.carryId && prevIds.has(a.carryId));
    const hasCarryOut = s.actions.some((a) => a.carryId && nextIds.has(a.carryId));

    const speaking = s.alignment?.words ?? [];
    const end = speaking.length ? speaking[speaking.length - 1].end + 0.3 : s.seconds;
    const clampedEnd = Math.max(0.5, Math.min(end, s.seconds));

    const events = [];
    const kineticWords = [];
    const emphasisWords = [];

    for (const a of s.actions) {
      if ((a.start ?? 0) < end) events.push(a.start ?? 0);
      const ks = a.keyTimes ?? (a.keys ?? []).filter((k) => k && k.t != null);
      for (const k of ks) {
        if (k.t < end) events.push(k.t);
      }
      if (a.kind === 'kinetic') {
        const wt = resolveKineticWordTimes(a, speaking);
        if (wt) {
          a.wordTimes = wt;
          for (const t of wt) if (t < clampedEnd) events.push(t);
        }
        const toks = String(a.text ?? '').trim().split(/\s+/).filter(Boolean);
        kineticWords.push(...toks);
        if (Array.isArray(a.emphasis)) emphasisWords.push(...a.emphasis);
      } else if (Array.isArray(a.emphasis)) {
        emphasisWords.push(...a.emphasis);
      }
    }

    events.sort((a, b) => a - b);
    s.pulses = planFocusPulses(events, clampedEnd);
    const all = [...events, ...s.pulses].sort((a, b) => a - b);
    for (const e of cadenceCheck(all, clampedEnd)) warnings.push(`scene ${si} "${s.heading}": ${e}`);
    const groups = s.actions.filter((a) => !ORNAMENT.has(a.kind)).length;
    if (groups > 6) warnings.push(`scene ${si} "${s.heading}": ${groups} groups on screen (advisory guideline: dense field allowed)`);

    const sceneGaps = gaps(all, clampedEnd).map((g) => g.len);
    const rawGaps = gaps(events, clampedEnd).map((g) => g.len);
    const maxGap = sceneGaps.length ? Math.max(...sceneGaps) : clampedEnd;
    const longestStillness = rawGaps.length ? Math.max(...rawGaps) : clampedEnd;
    const avgGap = sceneGaps.length ? sceneGaps.reduce((a, b) => a + b, 0) / sceneGaps.length : clampedEnd;
    const minGap = sceneGaps.length ? Math.min(...sceneGaps) : 0;
    const eventsPer10s = Number(((events.length / clampedEnd) * 10).toFixed(2));

    const camMode = typeof s.camera === 'object' ? s.camera?.mode ?? 'followActive' : s.camera ?? 'followActive';
    const transition = s.transitionIn ?? s.transition ?? 'slideLeft';

    // Motion energy score (0-100): event density, tight stillness, kinetic words, momentum carry, active camera
    const densityScore = Math.min(35, eventsPer10s * 6.5);
    const stillnessScore = Math.max(0, 25 * (1 - Math.max(0, longestStillness - 1.5) / 4.5));
    const kineticScore = Math.min(20, (kineticWords.length > 0 ? 10 : 0) + Math.min(10, emphasisWords.length * 2.5));
    const momentumScore = (hasCarryIn || hasCarryOut ? 10 : 0) + (camMode !== 'static' ? 6 : 0) + (['zoomThrough', 'matchCut', 'wipe'].includes(transition) ? 4 : 2);
    const energyScore = Math.round(Math.min(100, densityScore + stillnessScore + kineticScore + momentumScore));

    report.pulses += s.pulses.length;
    report.kineticWordsTotal += kineticWords.length;
    report.longestStillnessSec = Math.max(report.longestStillnessSec, Number(longestStillness.toFixed(2)));
    report.scenes.push({
      scene: si,
      heading: s.heading,
      seconds: Number(s.seconds.toFixed(2)),
      events: events.length,
      eventsPer10s,
      avgGapSec: Number(avgGap.toFixed(2)),
      minGapSec: Number(minGap.toFixed(2)),
      maxGapSec: Number(maxGap.toFixed(2)),
      longestStillnessSec: Number(longestStillness.toFixed(2)),
      pulses: s.pulses.length,
      groups,
      kineticWords: [...new Set(kineticWords)],
      emphasisWords: [...new Set(emphasisWords)],
      hasCarryIn,
      hasCarryOut,
      hasParallax: true,
      cameraMode: camMode,
      transition,
      energyScore,
    });
  });

  if (report.scenes.length) {
    report.avgEnergyScore = Math.round(
      report.scenes.reduce((sum, sc) => sum + sc.energyScore, 0) / report.scenes.length,
    );
  }
  return { errors, warnings, report };
}
