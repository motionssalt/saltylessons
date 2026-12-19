import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const read = (name) => readFileSync(name, 'utf8');
const json = (name) => JSON.parse(read(name));
const nonblank = (v) => typeof v === 'string' && !!v.trim();
const formatOK = (v) => ['long', 'teaser'].includes(v);
const continuityKeys = ['visualLanguage', 'motifs', 'palette', 'motionPalette', 'endFrame', 'nextPickup'];

export function chunkPaths(root, format) {
  if (!formatOK(format)) throw new Error(`Unsupported blueprint format: ${format}`);
  return {
    dir: join(root, format === 'teaser' ? 'blueprint-teaser' : 'blueprint'),
    md: join(root, format === 'teaser' ? 'BLUEPRINT.teaser.md' : 'BLUEPRINT.md'),
    json: join(root, format === 'teaser' ? 'blueprint.teaser.json' : 'blueprint.json'),
  };
}

export function readChunkPlan(root, format) {
  const p = chunkPaths(root, format);
  const plan = json(join(p.dir, 'CHUNKS.json'));
  if (plan.blueprint?.version !== 2 || plan.blueprint?.format !== format || Object.hasOwn(plan.blueprint, 'beats')) {
    throw new Error('CHUNKS.json must provide v2 blueprint header metadata without beats');
  }
  if (!Array.isArray(plan.chunks) || !plan.chunks.length) throw new Error('CHUNKS.json must list at least one chunk');
  let previousEnd = 0;
  for (const [i, chunk] of plan.chunks.entries()) {
    const id = `chunk-${String(i + 1).padStart(2, '0')}`;
    const { startLine, endLine } = chunk.scriptSpan ?? {};
    if (chunk.id !== id || !Number.isInteger(startLine) || !Number.isInteger(endLine) || startLine <= previousEnd || endLine < startLine ||
        !nonblank(chunk.emotionalArc) || !Number.isFinite(chunk.durationSec) || chunk.durationSec < 20 || chunk.durationSec > 60 ||
        !['pending', 'in_progress', 'written', 'reviewed'].includes(chunk.status)) {
      throw new Error(`${id}: invalid ID, overlapping/missing script span, arc, duration (20–60s), or status`);
    }
    previousEnd = endLine;
  }
  return { ...p, ...plan };
}

export function resumeChunk(root, format) {
  const { chunks, dir } = readChunkPlan(root, format);
  const i = chunks.findIndex((c) => c.status !== 'reviewed');
  if (i < 0) return null;
  const previous = i > 0 ? chunks[i - 1].id : null;
  return { ...chunks[i], nextAction: chunks[i].status === 'written' ? 'review' : 'write',
    previousMarkdown: previous ? read(join(dir, `${previous}.md`)) : null,
    previousContinuity: previous ? json(join(dir, `${previous}.json`)).continuity : null };
}

export function assembleChunks(root, format) {
  const plan = readChunkPlan(root, format);
  const { chunks, dir } = plan;
  const sourceFiles = new Set(chunks.flatMap(({ id }) => [`${id}.md`, `${id}.json`]));
  const unexpected = readdirSync(dir).filter((file) => /^chunk-.*\.(md|json)$/.test(file) && !sourceFiles.has(file));
  if (unexpected.length) throw new Error(`Unplanned chunk files: ${unexpected.join(', ')}`);
  const scriptFile = format === 'teaser' ? 'SCRIPT.teaser.md' : 'SCRIPT.md';
  const scriptLines = read(join(root, scriptFile)).trimEnd().split(/\r?\n/).length;
  const content = [];
  const beats = [];
  for (const chunk of chunks) {
    const { id } = chunk;
    if (chunk.scriptSpan.endLine > scriptLines) throw new Error(`${id}: script span exceeds ${scriptFile}`);
    if (chunk.status !== 'reviewed' || !nonblank(chunk.reviewNotes)) throw new Error(`${id}: not reviewed or missing review notes`);
    const text = read(join(dir, `${id}.md`));
    const raw = read(join(dir, `${id}.json`));
    if (hash(text) !== chunk.sha256?.md || hash(raw) !== chunk.sha256?.json) throw new Error(`${id}: reviewed source hash no longer matches`);
    const src = JSON.parse(raw);
    if (src.id !== id || !Array.isArray(src.beats) || !src.beats.length || !continuityKeys.every((key) => nonblank(src.continuity?.[key])) || !/\n#{1,6}\s+continuity\s*\r?\n\s*\S/i.test(text)) {
      throw new Error(`${id}: missing chunk identity, beats, or continuity notes`);
    }
    for (const beat of src.beats) {
      const expected = `${format === 'teaser' ? 'T' : 'B'}${String(beats.length + 1).padStart(3, '0')}`;
      if (beat.id !== expected || beat.status !== 'planned' || beat.deviationRef) throw new Error(`${id}: expected immutable planning beat ${expected}`);
      beats.push(beat);
    }
    content.push(text.trimEnd());
  }
  const blueprint = { ...plan.blueprint, beats };
  const md = `# ${blueprint.title}\n\n> **Imagination Rule:** Write the best, most expressive version of every beat with no regard for difficulty. Teaching clarity and legibility still win.\n\n${content.join('\n\n---\n\n')}\n`;
  const machine = `${JSON.stringify(blueprint, null, 2)}\n`;
  return { ...plan, blueprint, markdown: md, machine };
}

export function verifyChunkAssembly(root, format) {
  const plan = assembleChunks(root, format);
  for (const [path, expected] of [[plan.md, plan.markdown], [plan.json, plan.machine]]) {
    if (hash(read(path)) !== hash(expected)) throw new Error(`${path}: assembly hash mismatch; regenerate from reviewed chunks`);
  }
  return plan;
}

export function checkChunkHistory(plan, repoRoot) {
  const git = (...args) => execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  if (git('rev-parse', '--is-shallow-repository') === 'true') throw new Error('chunk history requires a full git checkout');
  const pathInRepo = (p) => relative(resolve(repoRoot), resolve(p));
  const added = (p) => git('log', '--diff-filter=A', '--reverse', '--format=%H', 'HEAD', '--', pathInRepo(p)).split('\n')[0];
  function before(older, newer, message) {
    try {
      if (!older || !newer || older === newer) throw new Error(message);
      git('merge-base', '--is-ancestor', older, newer);
    } catch { throw new Error(message); }
  }
  const manifest = join(plan.dir, 'CHUNKS.json');
  let last = added(manifest);
  for (const { id } of plan.chunks) {
    const md = added(join(plan.dir, `${id}.md`));
    const machine = added(join(plan.dir, `${id}.json`));
    if (!md || md !== machine) throw new Error(`${id}: commit the markdown and JSON together`);
    before(last, md, `${id}: commit the manifest first and each chunk in order, in a separate commit`);
    last = md;
  }
  for (const path of [plan.md, plan.json]) {
    const first = added(path);
    if (first) before(last, first, `${path}: commit assembly after all chunks`);
  }
}

export function withBuildStatus(bp, dir) {
  const file = join(dir, 'BUILD.json');
  if (!existsSync(file)) return bp;
  const statuses = json(file);
  const ids = new Set(bp.beats.map((beat) => beat.id));
  if (!statuses || typeof statuses !== 'object' || Array.isArray(statuses)) throw new Error('BUILD.json must map beat IDs to status records');
  for (const [id, entry] of Object.entries(statuses)) {
    if (!ids.has(id) || !['built', 'verified', 'substituted'].includes(entry?.status) ||
        (entry.status === 'substituted' && !nonblank(entry.deviationRef))) throw new Error(`BUILD.json: invalid status record for ${id}`);
  }
  return { ...bp, beats: bp.beats.map((b) => ({ ...b, ...(statuses[b.id] ? { status: statuses[b.id].status, deviationRef: statuses[b.id].deviationRef } : {}) })) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, slug, format = 'long'] = process.argv.slice(2);
  try {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '')) throw new Error('Usage: node scripts/blueprint-chunks.mjs <resume|review|assemble|check> <slug> [long|teaser]');
    const root = join('lessons', slug);
    if (command === 'resume') console.log(JSON.stringify(resumeChunk(root, format), null, 2));
    else if (command === 'review') {
      const plan = readChunkPlan(root, format);
      const chunk = plan.chunks.find((c) => c.status !== 'reviewed');
      const notes = process.argv.slice(5).join(' ').trim();
      if (chunk?.status !== 'written' || !notes) throw new Error('Review only the first written chunk; supply review notes after the format');
      chunk.sha256 = Object.fromEntries(['md', 'json'].map((ext) => [ext, hash(read(join(plan.dir, chunk.id + '.' + ext)))]));
      chunk.reviewNotes = notes;
      chunk.status = 'reviewed';
      writeFileSync(join(plan.dir, 'CHUNKS.json'), JSON.stringify({ blueprint: plan.blueprint, chunks: plan.chunks }, null, 2) + '\n');
    }
    else if (command === 'assemble') {
      const plan = assembleChunks(root, format);
      writeFileSync(plan.md, plan.markdown);
      writeFileSync(plan.json, plan.machine);
      console.log(`Assembled ${plan.chunks.length} reviewed chunks`);
    } else if (command === 'check') console.log(`Verified ${verifyChunkAssembly(root, format).chunks.length} reviewed chunks`);
    else throw new Error(`Unknown chunk command: ${command}`);
  } catch (err) {
    console.error(`blueprint-chunks: ${err.message}`);
    process.exitCode = 1;
  }
}
