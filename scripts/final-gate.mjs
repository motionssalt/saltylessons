import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
export async function finalGate(slug,formats){
 const root=`lessons/${slug}`;
 const state=JSON.parse(await readFile(`${root}/STATE.json`,'utf8'));
 const sha=createHash('sha256').update(await readFile(`${root}/lesson.json`)).digest('hex');
 for(const fmt of formats){const g=state.approvals?.[fmt];if(!g||g.lessonSha256!==sha||!/^[0-9]+$/.test(String(g.draftRun))||!['math','facts','visual','audio','sync'].every(k=>g[k]===true))throw Error(`Final prohibited: record draft checks and current lesson SHA-256 for ${slug}/${fmt}`);}
}
