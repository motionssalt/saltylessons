import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export async function finalGate(slug, formats, baseDir = 'lessons') {
  const root = `${baseDir}/${slug}`;
  let storyboard = '';
  try {
    storyboard = await readFile(`${root}/STORYBOARD.md`, 'utf8');
  } catch {
    throw Error(`Final prohibited: write ${root}/STORYBOARD.md before final render`);
  }
  if (storyboard.trim().length < 40) {
    throw Error(`Final prohibited: ${root}/STORYBOARD.md is too brief to guide animation and sound`);
  }

  const state = JSON.parse(await readFile(`${root}/STATE.json`, 'utf8'));
  const sha = createHash('sha256').update(await readFile(`${root}/lesson.json`)).digest('hex');
  for (const fmt of formats) {
    const g = state.approvals?.[fmt];
    if (
      !g ||
      g.lessonSha256 !== sha ||
      !/^[0-9]+$/.test(String(g.draftRun)) ||
      !['math', 'facts', 'visual', 'audio', 'sync'].every((k) => g[k] === true) ||
      String(g.notes || '').trim().length < 12
    ) {
      throw Error(
        `Final prohibited: record draft checks, frame-review notes, and current lesson SHA-256 for ${slug}/${fmt}`
      );
    }
  }
}
