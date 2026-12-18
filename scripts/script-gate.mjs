// G2: script integrity + length gate (Appendix A section 3.8). Pure functions, no I/O except gateFromFiles.
import {readFile} from 'node:fs/promises';

export const LIMITS = {rate: 135, stepPad: 1.5, conceptPad: 2.0, lo: 0.85, hi: 1.35, minConcept: 30, minStep: 10, wpmMin: 95, wpmMax: 165, maxTempo: 1.05, teaser: [60, 120]};

const WORD = /[\p{L}\p{N}]+(?:['\u2019-][\p{L}\p{N}]+)*/gu;
export const wordsOf = (t) => (String(t).normalize('NFKC').replace(/<!--[\s\S]*?-->/g, ' ').toLowerCase().replace(/\u2019/g, "'").match(WORD) || []);

// SCRIPT.md: "## Concept: title" starts a concept, "### Step: title" a worked step, any other text is narration.
// Lines starting with "#", ">" and HTML comments are structure/notes, not spoken words.
export function parseScript(md) {
  const concepts = []; let steps = 0; const words = [];
  for (const raw of String(md).replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/^##\s+Concept:\s*(.+)$/i))) { concepts.push({title: m[1].trim(), words: 0}); continue; }
    if (/^###\s+Step:/i.test(line)) { steps++; continue; }
    if (line.startsWith('#') || line.startsWith('>')) continue;
    const w = wordsOf(line);
    words.push(...w);
    if (concepts.length) concepts[concepts.length - 1].words += w.length;
  }
  return {words, concepts, steps};
}

export function expectedSeconds({words, steps, concepts}) {
  return words / LIMITS.rate * 60 + LIMITS.stepPad * steps + LIMITS.conceptPad * concepts;
}

export const lessonWords = (scenes) => scenes.flatMap((s) => (s.beats ?? [{text: s.narration ?? ''}]).flatMap((b) => wordsOf(b.text)));

// first index where two word arrays differ (or -1)
export function firstDiff(a, b) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i;
  return -1;
}

export function verbatimCheck(scriptWords, scenes) {
  const got = lessonWords(scenes);
  const i = firstDiff(scriptWords, got);
  if (i < 0) return [];
  return [`Script altered: input has ${scriptWords.length} words, lesson has ${got.length}; first difference at word ${i + 1} (input "${scriptWords[i] ?? '<end>'}" vs lesson "${got[i] ?? '<end>'}")`];
}

// timeline: scenes after TTS, each {seconds, concept?, step?, subtitles:[{start,end}]}
export function durationCheck({format = 'long', script, scenes, timeline, tempo = 1}) {
  const errors = [];
  const secs = timeline.reduce((a, s) => a + s.seconds, 0);
  const speech = timeline.reduce((a, s) => a + (s.subtitles ?? []).reduce((b, x) => b + (x.end - x.start), 0), 0);
  const W = script.words.length;
  const wpm = speech > 0 ? W / speech * 60 : 0;
  const info = {actual: +secs.toFixed(1), words: W, speech: +speech.toFixed(1), wpm: +wpm.toFixed(1)};
  if (tempo > LIMITS.maxTempo) errors.push(`Audio tempo ${tempo}x exceeds ${LIMITS.maxTempo}x`);
  if (wpm < LIMITS.wpmMin || wpm > LIMITS.wpmMax) errors.push(`Narration speed ${wpm.toFixed(0)} wpm outside ${LIMITS.wpmMin}-${LIMITS.wpmMax}`);
  if (format === 'teaser') {
    if (secs < LIMITS.teaser[0] || secs > LIMITS.teaser[1]) errors.push(`Teaser ${secs.toFixed(1)} s outside ${LIMITS.teaser[0]}-${LIMITS.teaser[1]} s`);
    return {errors, info};
  }
  const T = expectedSeconds({words: W, steps: script.steps, concepts: script.concepts.length});
  info.T_expected = +T.toFixed(1);
  info.ratio = +(secs / T).toFixed(2);
  if (secs < LIMITS.lo * T) errors.push(`Over-compressed: ${secs.toFixed(0)} s < ${LIMITS.lo} x T_expected (${T.toFixed(0)} s)`);
  if (secs > LIMITS.hi * T) errors.push(`Padded: ${secs.toFixed(0)} s > ${LIMITS.hi} x T_expected (${T.toFixed(0)} s)`);
  const per = new Map();
  scenes.forEach((s, i) => { if (s.concept) per.set(s.concept, (per.get(s.concept) ?? 0) + timeline[i].seconds); });
  for (const [c, v] of per) if (v < LIMITS.minConcept) errors.push(`Concept "${c}" gets ${v.toFixed(1)} s (< ${LIMITS.minConcept} s)`);
  scenes.forEach((s, i) => { if (s.step && timeline[i].seconds < LIMITS.minStep) errors.push(`Worked step "${s.heading}" gets ${timeline[i].seconds.toFixed(1)} s (< ${LIMITS.minStep} s)`); });
  return {errors, info};
}

export function preRenderCheck({format = 'long', scriptMd, scenes}) {
  const script = parseScript(scriptMd);
  const errors = verbatimCheck(script.words, scenes);
  if (format === 'long') {
    const concepts = new Set(scenes.map((s) => s.concept).filter(Boolean));
    if (script.concepts.length && concepts.size !== script.concepts.length) errors.push(`Script defines ${script.concepts.length} concepts but lesson tags ${concepts.size}`);
    const steps = scenes.filter((s) => s.step).length;
    if (steps !== script.steps) errors.push(`Script defines ${script.steps} worked steps but lesson tags ${steps}`);
  }
  return {script, errors};
}

export async function gateFromFiles(slug, format, scenes, timeline, base = 'lessons') {
  let md;
  try { md = await readFile(`${base}/${slug}/SCRIPT${format === 'teaser' ? '.teaser' : ''}.md`, 'utf8'); }
  catch { throw Error(`Render prohibited: ${base}/${slug}/SCRIPT${format === 'teaser' ? '.teaser' : ''}.md (the verbatim input script) is missing`); }
  const pre = preRenderCheck({format, scriptMd: md, scenes});
  const post = timeline ? durationCheck({format, script: pre.script, scenes, timeline}) : {errors: [], info: {}};
  const errors = [...pre.errors, ...post.errors];
  if (errors.length) throw Error(`Script/length gate failed for ${slug}/${format}:\n- ${errors.join('\n- ')}`);
  return post.info;
}
