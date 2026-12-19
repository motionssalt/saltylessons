import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { preRenderCheck } from './script-gate.mjs';
import { freshnessCheck, loadPrevious } from './freshness-check.mjs';
import { runVisualReview } from './visual-review.mjs';
import { checkDocsRead, REQUIRED_DOCS, ROUND_6_DOCS } from './docs-gate.mjs';
import { blueprintGate, requiresBlueprint } from './blueprint-gate.mjs';

export async function finalGate(slug, formats, baseDir = 'lessons') {
  const root = `${baseDir}/${slug}`;
  const lessonBytes = await readFile(`${root}/lesson.json`);
  const lesson = JSON.parse(lessonBytes.toString('utf8'));
  const needsBlueprint = requiresBlueprint(slug, lesson);
  if (needsBlueprint) {
    let bpMd = '';
    try {
      bpMd = await readFile(`${root}/BLUEPRINT.md`, 'utf8');
    } catch {
      throw Error(`Final prohibited: write ${root}/BLUEPRINT.md (and blueprint.json) before scene code and final render`);
    }
    if (bpMd.trim().length < 200) {
      throw Error(`Final prohibited: ${root}/BLUEPRINT.md is too brief (< 200 chars)`);
    }
  } else {
    let storyboard = '';
    try {
      storyboard = await readFile(`${root}/STORYBOARD.md`, 'utf8');
    } catch {
      throw Error(`Final prohibited: write ${root}/STORYBOARD.md before final render`);
    }
    if (storyboard.trim().length < 40) {
      throw Error(`Final prohibited: ${root}/STORYBOARD.md is too brief to guide animation and sound`);
    }
  }
  if (lesson.archivedPreRound3) {
    throw Error(`Final prohibited: ${slug} is archived pre-round-3; rebuild for round 3 under a new version`);
  }

  const state = JSON.parse(await readFile(`${root}/STATE.json`, 'utf8'));
  const sha = createHash('sha256').update(lessonBytes).digest('hex');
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
        `Final prohibited: record draft checks, frame-review notes, and current lesson SHA-256 for ${slug}/${fmt}`,
      );
    }
  }

  if (!lesson.gateExempt) {
    if (lesson.syncVersion < 3) {
      throw Error(`Final prohibited: ${slug} must use syncVersion: 3 (word-bound cues)`);
    }
    if (!lesson.ttsModel || lesson.ttsModel !== 's3-pro-free') {
      throw Error(`Final prohibited: ${slug} must set ttsModel: "s3-pro-free" (got ${JSON.stringify(lesson.ttsModel)})`);
    }
    const docsErrs = checkDocsRead(state, '.', lesson.blueprintVersion >= 2 ? ROUND_6_DOCS : REQUIRED_DOCS);
    if (docsErrs.length) {
      throw Error(`Final prohibited (docs_read gate failed):\n- ${docsErrs.join('\n- ')}`);
    }
    const vr = await runVisualReview(lesson, { requireEnacts: true });
    if (vr.errors.length) {
      throw Error(`Final prohibited (visual review failed):\n- ${vr.errors.join('\n- ')}`);
    }
    const fe = freshnessCheck({ lesson, previous: loadPrevious(slug, baseDir) });
    if (fe.length) {
      throw Error(`Final prohibited (freshness failed):\n- ${fe.join('\n- ')}`);
    }
    if (needsBlueprint) {
      const bpRes = blueprintGate(slug, formats, baseDir, { stage: 'final' });
      if (bpRes.errors.length) {
        throw Error(`Final prohibited (blueprint gate failed):\n- ${bpRes.errors.join('\n- ')}`);
      }
    }
    for (const fmt of formats) {
      const scriptFile = `${root}/SCRIPT${fmt === 'teaser' ? '.teaser' : ''}.md`;
      const md = await readFile(scriptFile, 'utf8');
      const pre = preRenderCheck({ format: fmt, scriptMd: md, scenes: lesson.formats?.[fmt] ?? [] });
      if (pre.errors.length) {
        throw Error(`Final prohibited (script gate failed for ${fmt}):\n- ${pre.errors.join('\n- ')}`);
      }
    }
  }
}
