import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { finalGate } from '../scripts/final-gate.mjs';
import { validateLesson } from '../scripts/validate.mjs';

test('finalGate requires STORYBOARD.md, SHA match, and frame-review notes', async () => {
  const root = mkdtempSync(join(tmpdir(), 'salty-gate-'));
  try {
    const dir = join(root, 'demo');
    mkdirSync(dir, { recursive: true });
    const lessonTxt = JSON.stringify({ title: 'Demo', gateExempt: true, formats: { long: [] } });
    const sha = createHash('sha256').update(lessonTxt).digest('hex');
    writeFileSync(join(dir, 'lesson.json'), lessonTxt);
    writeFileSync(
      join(dir, 'STATE.json'),
      JSON.stringify({
        approvals: {
          long: {
            draftRun: '123456',
            lessonSha256: sha,
            math: true,
            facts: true,
            visual: true,
            audio: true,
            sync: true,
            notes: 'Checked contact sheet frames and audio sync cleanly.',
          },
        },
      }),
    );
    await assert.rejects(() => finalGate('demo', ['long'], root), /STORYBOARD\.md/);
    writeFileSync(
      join(dir, 'STORYBOARD.md'),
      '# Storyboard\n| Scene | Line | Motion | Camera | Sound |\n| 1 | Hook | Pop + oops | pushIn | hit |\n',
    );
    await finalGate('demo', ['long'], root);
    writeFileSync(
      join(dir, 'STATE.json'),
      JSON.stringify({
        approvals: {
          long: {
            draftRun: '123456',
            lessonSha256: sha,
            math: true,
            facts: true,
            visual: true,
            audio: true,
            sync: true,
            notes: 'ok',
          },
        },
      }),
    );
    await assert.rejects(() => finalGate('demo', ['long'], root), /frame-review notes/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('validateLesson rejects non-approved or paid ttsModel and recap KEEP THIS card', () => {
  assert.throws(
    () =>
      validateLesson({
        title: 'Bad Voice',
        ttsModel: 'espeak-ng',
        formats: {
          long: [{ heading: 'Hi', seconds: 3, beats: [{ text: 'Hello.', actions: [0] }], actions: [{ kind: 'write', text: 'Hi', start: 0 }] }],
        },
      }),
    /Allowed TTS model/,
  );
  assert.throws(
    () =>
      validateLesson({
        title: 'Recap Card',
        ttsModel: 's3-pro-free',
        formats: {
          long: [{ heading: 'Hi', seconds: 3, beats: [{ text: 'Hello.', actions: [0] }], actions: [{ kind: 'recap', text: 'Keep this', start: 0 }] }],
        },
      }),
    /recap|allowedValues/,
  );
});
