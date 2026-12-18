// G5: scene-level motion planning after TTS timing is known: impact limiter, ambient focus pulses, cadence + clutter checks.
import {limitImpacts, planFocusPulses, cadenceCheck, CADENCE} from '../engine/presets.mjs';

const ORNAMENT = new Set(['underline', 'circle', 'highlight', 'arrow', 'pointer', 'cross']);
export const isImpact = (a) => Boolean(a.impact || a.pop || a.color === 'rose');

export function planMotion(scenes) {
  const errors = [], report = {impactsKept: 0, impactsDropped: 0, pulses: 0, scenes: []};
  let off = 0; const impacts = [];
  scenes.forEach((s, si) => {
    s.actions.forEach((a, ai) => { if (isImpact(a)) impacts.push({t: off + (a.start ?? 0), si, ai}); });
    off += s.seconds;
  });
  const {kept, dropped} = limitImpacts(impacts);
  for (const d of dropped) scenes[d.si].actions[d.ai].noShake = true;
  report.impactsKept = kept.length; report.impactsDropped = dropped.length;
  scenes.forEach((s, si) => {
    const speaking = (s.alignment?.words ?? []);
    const end = speaking.length ? speaking[speaking.length - 1].end + 0.3 : s.seconds;
    const events = [];
    for (const a of s.actions) {
      if ((a.start ?? 0) < end) events.push(a.start ?? 0);
      const ks = a.keyTimes ?? (a.keys ?? []).filter((k) => k && k.t != null);
      for (const k of ks) if (k.t < end) events.push(k.t);
    }
    events.sort((a, b) => a - b);
    s.pulses = planFocusPulses(events, Math.min(end, s.seconds));
    const all = [...events, ...s.pulses];
    for (const e of cadenceCheck(all, Math.min(end, s.seconds))) errors.push(`scene ${si} "${s.heading}": ${e}`);
    const groups = s.actions.filter((a) => !ORNAMENT.has(a.kind)).length;
    if (groups > 6) errors.push(`scene ${si} "${s.heading}": ${groups} groups on screen (max 6)`);
    report.pulses += s.pulses.length;
    report.scenes.push({scene: si, events: events.length, pulses: s.pulses.length, groups});
  });
  report.targetSeconds = CADENCE.target;
  return {errors, report};
}
