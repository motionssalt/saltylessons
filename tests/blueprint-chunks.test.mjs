import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assembleChunks, checkChunkHistory, chunkPaths, resumeChunk, verifyChunkAssembly, withBuildStatus } from '../scripts/blueprint-chunks.mjs';

const sha = (text) => createHash('sha256').update(text).digest('hex');
function fixture(t, format = 'long') {
  const repo = mkdtempSync(join(tmpdir(), 'salty-chunks-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const root = join(repo, 'lessons', 'paper-trails');
  const { dir, md, json } = chunkPaths(root, format);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, format === 'long' ? 'SCRIPT.md' : 'SCRIPT.teaser.md'), 'Line one\nLine two\n');
  const plan = { blueprint: { version: 2, format, title: 'Paper trails' }, chunks: [1, 2].map((i) => ({
    id: `chunk-0${i}`, scriptSpan: { startLine: i, endLine: i }, emotionalArc: 'From tension to relief', durationSec: 30, status: 'pending',
  })) };
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { stdio: 'pipe' });
  git('init', '-q');
  const commit = (message) => { git('add', '.'); git('-c', 'user.name=Test', '-c', 'user.email=test@example.test', 'commit', '-qm', message); };
  const save = () => writeFileSync(join(dir, 'CHUNKS.json'), JSON.stringify(plan));
  save();
  commit('Plan');
  const continuity = Object.fromEntries(['visualLanguage', 'motifs', 'palette', 'motionPalette', 'endFrame', 'nextPickup'].map((k) => [k, 'Folded paper stays on the left']));
  function chunk(i, status = 'reviewed') {
    const c = plan.chunks[i - 1];
    const doc = `## Sequence ${i}\n\nA paper leaf reveals the answer.\n\n### Continuity\n\nFold stays visible.\n`;
    const data = JSON.stringify({ id: c.id, continuity, beats: [{ id: `${format === 'long' ? 'B' : 'T'}00${i}`, status: 'planned' }] });
    writeFileSync(join(dir, `${c.id}.md`), doc);
    writeFileSync(join(dir, `${c.id}.json`), data);
    Object.assign(c, { status, reviewNotes: 'Reframed the fold before the cut', sha256: { md: sha(doc), json: sha(data) } });
    save();
  }
  const assemble = () => { const p = assembleChunks(root, format); writeFileSync(md, p.markdown); writeFileSync(json, p.machine); return p; };
  return { repo, root, dir, md, json, commit, chunk, assemble, continuity };
}

test('cold checkout resumes at next chunk with previous continuity', (t) => {
  const f = fixture(t);
  f.chunk(1); f.commit('First chunk');
  const clone = mkdtempSync(join(tmpdir(), 'salty-resume-'));
  t.after(() => rmSync(clone, { recursive: true, force: true }));
  execFileSync('git', ['clone', '-q', f.repo, clone]);
  const next = resumeChunk(join(clone, 'lessons', 'paper-trails'), 'long');
  assert.equal(next.id, 'chunk-02');
  assert.equal(next.nextAction, 'write');
  assert.deepEqual(next.previousContinuity, f.continuity);
  f.chunk(2, 'written');
  assert.equal(resumeChunk(f.root, 'long').nextAction, 'review');
  assert.throws(f.assemble, /not reviewed/);
});

test('requires separate chunk commits and detects source or aggregate edits', (t) => {
  const f = fixture(t, 'teaser');
  f.chunk(1); f.commit('First chunk');
  f.chunk(2); f.commit('Second chunk');
  f.assemble(); f.commit('Assemble');
  const verified = verifyChunkAssembly(f.root, 'teaser');
  checkChunkHistory(verified, f.repo);
  assert.deepEqual(verified.blueprint.beats.map((b) => b.id), ['T001', 'T002']);
  appendFileSync(f.md, 'Unauthorised assembly edit.');
  assert.throws(() => verifyChunkAssembly(f.root, 'teaser'), /assembly hash mismatch/);
  appendFileSync(join(f.dir, 'chunk-01.md'), 'Unreviewed source edit.');
  assert.throws(f.assemble, /reviewed source hash/);
});

test('rejects batching chunks into one commit', (t) => {
  const f = fixture(t);
  f.chunk(1); f.chunk(2); f.commit('Batched');
  assert.throws(() => checkChunkHistory(f.assemble(), f.repo), /separate commit/);
});

test('build ledger cannot alter the plan or invent beat IDs', (t) => {
  const f = fixture(t);
  f.chunk(1); f.chunk(2);
  const { blueprint } = f.assemble();
  const ledger = join(f.dir, 'BUILD.json');
  writeFileSync(ledger, '{"B001":{"status":"built","narration":"changed"}}');
  assert.equal(withBuildStatus(blueprint, f.dir).beats[0].status, 'built');
  assert.equal(blueprint.beats[0].status, 'planned');
  assert.equal(withBuildStatus(blueprint, f.dir).beats[0].narration, undefined);
  writeFileSync(ledger, '{"B042":{"status":"verified"}}');
  assert.throws(() => withBuildStatus(blueprint, f.dir), /B042/);
});
