// Usage: node scripts/write-chunk-review.mjs <slug> <format> <chunk-id> <notes.json>
// notes.json: {"B001": {"result": "matched|fixed|substituted", "notes": "..."} , ...}
// Computes the hashes that scripts/chunk-review.mjs verifies and writes reports/<slug>/chunks/<format>/<chunk>/REVIEW.json.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {chunkFolder} from './chunk-blueprint.mjs';
import {selectChunkScenes} from './chunk-review.mjs';

const [slug, format, chunk, notesPath] = process.argv.slice(2);
if (!slug || !format || !chunk || !notesPath) { console.error('usage: write-chunk-review <slug> <format> <chunk> <notes.json>'); process.exit(2); }
const sha = (x) => createHash('sha256').update(x).digest('hex');
const lesson = JSON.parse(readFileSync(join('lessons', slug, 'lesson.json'), 'utf8'));
const {beats} = JSON.parse(readFileSync(join(chunkFolder('lessons', slug, format), `${chunk}.json`), 'utf8'));
const dir = join('reports', slug, 'chunks', format, chunk);
const scenes = selectChunkScenes(lesson.formats[format].scenes ?? lesson.formats[format], beats);
const notes = JSON.parse(readFileSync(notesPath, 'utf8'));
const review = {
  draftRun: readFileSync(join(dir, 'draft-run.txt'), 'utf8').trim(),
  sceneSha256: sha(JSON.stringify(scenes)),
  blueprintSha256: sha(JSON.stringify(beats.map(({status, deviationRef, ...b}) => b))),
  previewSha256: sha(readFileSync(join(dir, 'preview.mp4'))),
  beats: Object.fromEntries(beats.map((b) => [b.id, notes[b.id]])),
};
for (const b of beats) if (!review.beats[b.id]) throw Error(`no review note for ${b.id}`);
writeFileSync(join(dir, 'REVIEW.json'), JSON.stringify(review, null, 2) + '\n');
console.log(`wrote ${join(dir, 'REVIEW.json')}`);
