import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { firstDiff, parseScript, wordsOf } from './script-gate.mjs';

export function validateChunkNarration(script, sections) {
  const lines = script.split(/\r?\n/);
  const covered = [];
  for (const {id, scriptSpan: {start, end}, beats} of sections) {
    if (end > lines.length) throw Error(`${id}: script span exceeds the final script`);
    const expected = parseScript(lines.slice(start - 1, end).join('\n')).words;
    const supplied = beats.flatMap(({narration}) => wordsOf(narration ?? ''));
    const at = firstDiff(expected, supplied);
    if (!expected.length || at >= 0) throw Error(`${id}: blueprint narration differs from its final script span${at >= 0 ? ` at word ${at + 1}` : ''}`);
    covered.push(...expected);
  }
  if (firstDiff(parseScript(script).words, covered) >= 0) throw Error('Chunk spans omit spoken words from the final script');
}

const text = (x) => typeof x === 'string' && x.trim().length >= 8;
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const names = ['visualLanguage', 'motifs', 'palette', 'onScreen', 'handoff'];

export const chunkFolder = (root, slug, format) => join(root, slug, format === 'teaser' ? 'blueprint-teaser' : 'blueprint');
export const nextChunk = ({chunks}) => chunks.find(({status}) => status !== 'reviewed') ?? null;

export function assembleChunks(root, slug, format) {
  const folder = chunkFolder(root, slug, format);
  const { metadata, chunks } = json(join(folder, 'CHUNKS.json'));
  if (!Array.isArray(chunks) || !chunks.length || metadata?.version !== 2 || metadata.slug !== slug || metadata.format !== format) {
    throw Error('CHUNKS.json requires nonempty chunks and matching v2 metadata');
  }
  const beats = [], sections = [], sources = [], scriptSections = [], ids = new Set();
  const expectedFiles = new Set();
  let scriptEnd = 0;
  const musicKeys = ["swells", "ducks", "drops", "keyChanges"];
  for (const [i, chunk] of chunks.entries()) {
    const id = `chunk-${String(i + 1).padStart(2, '0')}`;
    const span = chunk.scriptSpan;
    if (chunk.id !== id || chunk.status !== 'reviewed' || !text(chunk.emotionalArc) || !text(chunk.reviewFinding) ||
        !Number.isFinite(chunk.durationSeconds) || chunk.durationSeconds < 20 || chunk.durationSeconds > 60 ||
        !Number.isInteger(span?.start) || !Number.isInteger(span?.end) || span.start < 1 || span.start <= scriptEnd || span.end < span.start) {
      throw Error(`${id}: needs reviewed status, review finding, emotional arc, 20–60 seconds and ordered non-overlapping 1-based script spans`);
    }
    scriptEnd = span.end;
    if (musicKeys.some((key) => !text(chunk.musicPlan?.[key]))) throw Error(`${id}: incomplete chunk music plan`);
    const mdName = `${id}.md`, jsonName = `${id}.json`;
    expectedFiles.add(mdName); expectedFiles.add(jsonName);
    const md = readFileSync(join(folder, mdName), 'utf8');
    const raw = readFileSync(join(folder, jsonName), 'utf8');
    const item = JSON.parse(raw);
    const continuity = md.split(/^#{2,6}\s+Continuity\s*$/im);
    if (continuity.length !== 2 || !text(continuity[1]) || /^#{2,6}\s/m.test(continuity[1]) ||
        names.some((key) => !text(item.continuity?.[key]))) {
      throw Error(`${id}: end the Markdown with a Continuity block and populate ${names.join(', ')} in JSON`);
    }
    if (!Array.isArray(item.beats) || item.beats.length < 8 || item.beats.length > 25) throw Error(`${id}: expected 8–25 beats`);
    for (const beat of item.beats) {
      if (typeof beat?.id !== 'string' || ids.has(beat.id)) throw Error(`${id}: missing or duplicate beat ID`);
      ids.add(beat.id); beats.push(beat);
    }
    scriptSections.push({id, scriptSpan: span, beats: item.beats});
    sections.push(md.trimEnd());
    sources.push({id, mdSha256: digest(md), jsonSha256: digest(raw)});
  }
  const extras = readdirSync(folder).filter((f) => /^chunk-.*\.(json|md)$/.test(f) && !expectedFiles.has(f));
  if (extras.length) throw Error(`untracked chunks: ${extras.join(', ')}`);
  const scriptName = `SCRIPT${format === 'teaser' ? '.teaser' : ''}.md`;
  validateChunkNarration(readFileSync(join(root, slug, scriptName), 'utf8'), scriptSections);
  const manifestSha256 = digest(readFileSync(join(folder, 'CHUNKS.json')));
  const md = `# ${metadata.title}\n\n## Imagination Rule\n\nPlan the best teaching sequence first, with no regard for difficulty.\n\n<!-- CHUNKS.json sha256: ${manifestSha256} -->\n\n${sections.join('\n\n---\n\n')}\n`;
  const bp = {...metadata, manifestSha256, sources, beats};
  return {md, json: `${JSON.stringify(bp, null, 2)}\n`, sources, folder};
}

export function verifyChunkHistory(repoRoot, folder, sources) {
  const git = (...args) => execFileSync('git', ['-C', repoRoot, ...args], {encoding:'utf8', stdio:['ignore','pipe','pipe']}).trim();
  const added = (path) => git('log','--diff-filter=A','--reverse','--format=%H','--',path).split('\n')[0];
  const before = (a,b) => {
    if (!a || !b || a === b) return false;
    try { git('merge-base','--is-ancestor',a,b); return true; } catch { return false; }
  };
  if (git('rev-parse','--is-shallow-repository') === 'true') throw Error('chunk history requires a full clone');
  const manifest = join(folder, 'CHUNKS.json');
  let previousCommit = added(manifest), previousId;
  for (const { id } of sources) {
    const current = added(join(folder, `${id}.md`));
    if (!before(previousCommit,current) || added(join(folder, `${id}.json`)) !== current) {
      throw Error(`${id}: its Markdown and JSON must be introduced together, in a separate commit after the previous checkpoint`);
    }
    const checkpoints = git('show', `${current}:${manifest}`);
    const state = JSON.parse(checkpoints).chunks;
    if (!state.some((c) => c.id === id && ['written','reviewed'].includes(c.status)) ||
        (previousId && !state.some((c) => c.id === previousId && c.status === 'reviewed'))) {
      throw Error(`${id}: commit must record its written status and the preceding chunk's review`);
    }
    previousCommit = current; previousId = id;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [slug, format = 'long', op = 'assemble'] = process.argv.slice(2);
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug ?? '') || !['long','teaser'].includes(format) || !['assemble','next'].includes(op)) {
    throw Error('Usage: node scripts/chunk-blueprint.mjs <slug> [long|teaser] [assemble|next]');
  }
  const folder = chunkFolder('lessons',slug,format);
  if (op === 'next') console.log(JSON.stringify(nextChunk(json(join(folder,'CHUNKS.json'))), null, 2));
  else {
    const result = assembleChunks('lessons',slug,format);
    const suffix = format === 'teaser' ? '.teaser' : '';
    writeFileSync(join('lessons',slug,`BLUEPRINT${suffix}.md`),result.md);
    writeFileSync(join('lessons',slug,`blueprint${suffix}.json`),result.json);
  }
}
