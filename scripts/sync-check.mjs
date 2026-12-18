// G3: automated sync check. Input: alignment.json {format, fps, scenes:[{index, seconds, alignment:{source, words, cues, unbound}}]}
export const WINDOWS = {noun: [-0.35, 0.0], count: [-0.1, 0.1], punch: [0.0, 0.3]};
export const MIN_CUT_SILENCE = 0.4;

export function checkSync(al, {final = false, requireBound = false} = {}) {
  const errors = [], report = [], fr = 1 / (al.fps ?? 30), tol = fr + 1e-6;
  al.scenes.forEach((sc, si) => {
    const a = sc.alignment ?? {};
    if (final && a.source !== 'whisper' && a.source !== 'silent') errors.push(`scene ${si}: alignment source is "${a.source}", final renders need forced alignment (whisper)`);
    for (const c of a.cues ?? []) {
      const [lo, hi] = WINDOWS[c.rule] ?? WINDOWS.noun;
      const off = c.start - c.tWord;
      const ok = off >= lo - tol && off <= hi + tol;
      report.push({scene: si, action: c.action, key: c.key, word: c.word, rule: c.rule, offsetMs: Math.round(off * 1000), window: [lo * 1000, hi * 1000], ok});
      if (!ok) errors.push(`scene ${si} action ${c.action} "${c.word}" (${c.rule}): offset ${Math.round(off * 1000)} ms outside [${lo * 1000}, ${hi * 1000}] ms`);
    }
    if (requireBound && (a.unbound ?? []).length) errors.push(`scene ${si}: actions ${a.unbound.join(',')} have no word-bound cue (hand-timed cues are not allowed)`);
    const words = a.words ?? [];
    for (const c of a.cues ?? []) if (c.start >= sc.seconds) errors.push(`scene ${si} action ${c.action}: cue starts after the scene ends`);
    if (si > 0) {
      const prev = al.scenes[si - 1].alignment?.words ?? [];
      const lastEnd = prev.length ? prev[prev.length - 1].end : 0;
      const gap = (al.scenes[si - 1].seconds - lastEnd) + (words.length ? words[0].start : 0);
      report.push({cut: si, silenceMs: Math.round(gap * 1000), ok: gap >= MIN_CUT_SILENCE});
      if (gap < MIN_CUT_SILENCE) errors.push(`cut before scene ${si}: only ${Math.round(gap * 1000)} ms of silence (need >= ${MIN_CUT_SILENCE * 1000} ms)`);
    }
  });
  return {errors, report};
}

export function buildAlignment(format, scenes, fps = 30) {
  return {format, fps, scenes: scenes.map((s, index) => ({index, seconds: s.seconds, alignment: s.alignment}))};
}
