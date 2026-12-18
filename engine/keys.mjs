// G5/G6: word-bound keyframes. An action may carry `init` (starting state) and `keys` [{cue,set,dur,ease}]. scripts/voice.py
// resolves each key's cue word to an absolute scene time (`a.keyTimes`). stateAt() turns those into a state object for any
// time, tweening numbers and switching everything else. Generators are pure functions of that state, so a visual can be
// choreographed word by word without hand-typed seconds.
import {EASE_EDITORIAL, EASE_MORPH, EASE_LINEAR, spring, SPRINGS, clamp} from './presets.mjs';

export const EASES = {
  editorial: EASE_EDITORIAL,
  morph: EASE_MORPH,
  linear: EASE_LINEAR,
  // bounce: ~9 % overshoot spring, only for tactile objects, labels, answers (Victor's expressive wants)
  spring: (u) => spring(u * 0.55, SPRINGS.expressive),
  tactile: (u) => spring(u * 0.4, SPRINGS.tactile),
};
export const DEFAULT_KEY_DUR = 0.55;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// keyTimes: [{t, set, dur?, ease?}] (absolute seconds in the scene), init: {prop: value}
export function stateAt(init = {}, keyTimes = [], t) {
  const state = {...init};
  const sorted = [...keyTimes].sort((a, b) => a.t - b.t);
  const cur = {...init};
  for (const k of sorted) {
    const dur = k.dur ?? DEFAULT_KEY_DUR;
    const ease = EASES[k.ease ?? 'editorial'] ?? EASES.editorial;
    for (const [prop, target] of Object.entries(k.set ?? {})) {
      const from = cur[prop];
      if (t >= k.t + dur) { state[prop] = target; cur[prop] = target; continue; }
      if (t < k.t) continue; // key not reached yet; state keeps the previous value
      if (isNum(from) && isNum(target)) {
        const u = clamp((t - k.t) / Math.max(1e-6, dur));
        state[prop] = from + (target - from) * ease(u);
      } else {
        state[prop] = target; // non-numeric: switch at the key time
      }
      cur[prop] = target;
    }
  }
  return state;
}

// seconds since the most recent key fired (for pulses on discrete changes), Infinity if none
export function sinceLastKey(keyTimes = [], t) {
  let last = -Infinity;
  for (const k of keyTimes) if (k.t <= t && k.t > last) last = k.t;
  return last === -Infinity ? Infinity : t - last;
}
