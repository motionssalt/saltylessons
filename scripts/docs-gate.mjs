// Mandatory docs_read gate: blocks renders if STATE.json is missing docs_read,
// omits any required doc from docs/START_HERE.md, has a missing/short takeaway,
// or records a stale SHA-256 content hash.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const REQUIRED_DOCS = [
  'docs/START_HERE.md',
  'docs/BLUEPRINT_GUIDE.md',
  'docs/VIDEO_CRAFT_GUIDE.md',
  'docs/SKILLS_DIGEST.md',
  'docs/LIBRARY.md',
  'docs/VOICES.md',
  'docs/QUALITY_GATE.md',
];

export const ROUND_6_DOCS = [...REQUIRED_DOCS, 'docs/ROUND_6_CHUNKS.md', 'docs/MOTION_LANGUAGE.md', 'docs/TRANSITIONS.md'];
export const ROUND_7_DOCS = [...ROUND_6_DOCS, 'docs/LIMITS_AUDIT.md', 'docs/PALETTE.md', 'docs/AUDIO_ARCHITECTURE.md'];

export function computeDocHashes(rootDir = '.', required = REQUIRED_DOCS) {
  const out = {};
  for (const rel of required) {
    const bytes = readFileSync(join(rootDir, rel));
    out[rel] = createHash('sha256').update(bytes).digest('hex');
  }
  return out;
}

function normalizeEntries(raw) {
  const map = new Map();
  if (!raw) return map;
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const key = item.path ?? item.doc ?? item.file;
      if (typeof key === 'string') map.set(key.replace(/^\.\//, ''), item);
    }
    return map;
  }
  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (v && typeof v === 'object') map.set(k.replace(/^\.\//, ''), v);
    }
  }
  return map;
}

export function checkDocsRead(state, rootDir = '.', required = REQUIRED_DOCS) {
  const errors = [];
  if (!state || typeof state !== 'object' || !state.docs_read) {
    return [
      'STATE.json is missing docs_read. Read docs/START_HERE.md and every listed doc, then run `node scripts/docs-gate.mjs --hashes` to record exact SHA-256 hashes and one-line takeaways.',
    ];
  }
  const current = computeDocHashes(rootDir, required);
  const entries = normalizeEntries(state.docs_read);
  for (const rel of required) {
    const entry = entries.get(rel);
    if (!entry) {
      errors.push(`docs_read is missing required doc: ${rel}`);
      continue;
    }
    const takeaway = String(entry.takeaway ?? entry.summary ?? '').trim();
    if (takeaway.length < 12) {
      errors.push(`docs_read takeaway for ${rel} must be at least 12 characters`);
    }
    const recordedHash = String(entry.sha256 ?? entry.hash ?? '').trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(recordedHash)) {
      errors.push(`docs_read hash for ${rel} is missing or not a valid SHA-256 hex digest`);
    } else if (recordedHash !== current[rel]) {
      errors.push(`docs_read hash for ${rel} is stale (recorded ${recordedHash.slice(0, 12)}..., current ${current[rel].slice(0, 12)}...) — re-read doc and update hash`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv[2];
  if (arg === '--hashes') {
    const required = process.argv.includes('--legacy') ? REQUIRED_DOCS : process.argv.includes('--round6') ? ROUND_6_DOCS : ROUND_7_DOCS;
    const hashes = computeDocHashes('.', required);
    const template = Object.fromEntries(
      required.map((rel) => [rel, { sha256: hashes[rel], takeaway: '<one-line takeaway from reading this doc>' }]),
    );
    console.log(JSON.stringify(template, null, 2));
    process.exit(0);
  }
  if (!arg) {
    console.error('Usage: node scripts/docs-gate.mjs <slug> | --hashes');
    process.exit(2);
  }
  const state = JSON.parse(readFileSync(`lessons/${arg}/STATE.json`, 'utf8'));
  const lessonPath = `lessons/${arg}/lesson.json`;
  const _lj = existsSync(lessonPath) ? JSON.parse(readFileSync(lessonPath,'utf8')) : {};
  const required = _lj.blueprintVersion === 1 ? REQUIRED_DOCS : (_lj.round >= 7 || _lj.blueprintVersion >= 3) ? ROUND_7_DOCS : ROUND_6_DOCS;
  const errs = checkDocsRead(state, '.', required);
  if (errs.length) {
    console.error(`docs-gate FAILED for ${arg}:\n- ${errs.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`docs-gate PASSED for ${arg} (${required.length}/${REQUIRED_DOCS.length} docs verified)`);
}
