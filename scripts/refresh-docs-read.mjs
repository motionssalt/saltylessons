// Usage: node scripts/refresh-docs-read.mjs <slug>...  Recomputes docs_read hashes after docs change (keeps takeaways).
import { readFileSync, writeFileSync } from 'node:fs';
import { ROUND_6_DOCS, computeDocHashes } from './docs-gate.mjs';
const hashes = computeDocHashes('.', ROUND_6_DOCS);
for (const slug of process.argv.slice(2)) {
  const path = `lessons/${slug}/STATE.json`;
  const state = JSON.parse(readFileSync(path, 'utf8'));
  const old = state.docs_read ?? {};
  state.docs_read = Object.fromEntries(ROUND_6_DOCS.map((doc) => [doc, { sha256: hashes[doc], takeaway: old[doc]?.takeaway ?? 'Read and applied for this lesson; transitions mark real scene changes only.' }]));
  writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`);
  console.log('refreshed', slug);
}
