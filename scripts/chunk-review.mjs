import {createHash} from 'node:crypto';
import {readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {chunkFolder} from './chunk-blueprint.mjs';

const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const json = path => JSON.parse(readFileSync(path,'utf8'));
const present = (path) => {try {return statSync(path).size > 0;} catch {return false;}};
const tags = scene => new Set([...(scene.beatIds??[]),...(scene.beats??[]).flatMap(b=>b.beatIds??[]),...(scene.actions??[]).flatMap(a=>a.beatId?[a.beatId]:[])]);

export function selectChunkScenes(scenes, beats) {
  const target = new Set(beats.map(b=>b.id));
  const indexes = [];
  const seen = new Set();
  for (const [i,scene] of scenes.entries()) {
    const ids=[...tags(scene)];
    if (!ids.some(id=>target.has(id))) continue;
    if (ids.some(id=>!target.has(id))) throw Error(`Scene ${i+1} spans multiple chunks; split it before preparing the preview`);
    indexes.push(i); for (const id of ids) seen.add(id);
  }
  if (seen.size!==target.size || indexes.some((i,k)=>i!==indexes[0]+k)) throw Error('Chunk preview needs contiguous scenes explicitly tagged with every beat in the chunk');
  return indexes.map(i=>scenes[i]);
}

export function reviewChunks(base,slug,format,scenes,{reports='reports',before}={}) {
  const folder = chunkFolder(base,slug,format);
  const out = join(reports,slug,'chunks',format);
  const {chunks} = json(join(folder,'CHUNKS.json'));
  if (before && !chunks.some(c=>c.id===before)) throw Error(`Unknown chunk ${before}`);
  for (const {id} of chunks) {
    if (id===before) return;
    const {beats} = json(join(folder,`${id}.json`));
    const chunkScenes = selectChunkScenes(scenes,beats);
    const dir = join(out,id);
    const review = json(join(dir,'REVIEW.json'));
    const sceneSha = createHash('sha256').update(JSON.stringify(chunkScenes)).digest('hex');
    const blueprintSha = createHash('sha256').update(JSON.stringify(beats.map(({status,deviationRef,...b})=>b))).digest('hex');
    if (!/^\d+$/.test(String(review.draftRun)) || review.sceneSha256!==sceneSha || review.blueprintSha256!==blueprintSha) throw Error(`${id}: review must identify the Actions run and current scene/plan hashes`);
    const video = join(dir,'preview.mp4');
    if (!present(video) || review.previewSha256!==sha(video)) throw Error(`${id}: missing or stale preview.mp4`);
    for (const b of beats) {
      if ((review.beats?.[b.id]?.notes ?? '').trim().length<12 || !['matched','fixed','substituted'].includes(review.beats?.[b.id]?.result)) throw Error(`${id}: missing approved comparison for ${b.id}`);
      if ((review.beats[b.id].result==='substituted') !== (b.status==='substituted')) throw Error(`${id}: substitution review disagrees with blueprint status for ${b.id}`);
      for (const frame of ['start','mid','end']) if (!present(join(dir,`${b.id}-${frame}.jpg`))) throw Error(`${id}: missing ${b.id}-${frame}.jpg`);
    }
  }
  if (!present(join(out,'contact-sheet.png'))) throw Error(`Missing full-lesson contact sheet: ${out}/contact-sheet.png`);
}
