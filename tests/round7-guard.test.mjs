import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLessonForRound7Refs, scanRepoForRound7Refs } from '../scripts/round7-guard.mjs';

test('round7-guard passes on the clean reverted repo', () => {
  assert.deepEqual(scanRepoForRound7Refs('.'), []);
});

test('round7-guard rejects removed recipe, background, focusMoment, and rejected docs in new lessons', () => {
  const bad = {
    formats: {
      long: [
        {
          heading: 'Demo',
          background: 'darkStage',
          beats: [{ text: 'hi', focusMoment: 'darkGlow', actions: [0] }],
          actions: [{ kind: 'recipe', recipe: 'iconToPill', note: 'docs/PALETTE.md' }],
        },
      ],
    },
  };
  const errs = checkLessonForRound7Refs(bad, 'brand-new-lesson');
  assert.ok(errs.some((e) => /background/.test(e)));
  assert.ok(errs.some((e) => /recipe/.test(e)));
  assert.ok(errs.some((e) => /focusMoment/.test(e)));
  assert.ok(errs.some((e) => /PALETTE\.md/.test(e)));
});

test('round7-guard exempts archived Round 7 slugs so historical files stay untouched', () => {
  const archived = { formats: { long: [{ heading: 'Demo', background: 'darkStage', actions: [{ kind: 'recipe' }] }] } };
  assert.deepEqual(checkLessonForRound7Refs(archived, 'standing-wave-nodes'), []);
});
