import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { checkVoice } from '../scripts/voice-gate.mjs';

const voicesDoc = JSON.parse(await readFile(new URL('../voices/VOICES.json', import.meta.url)));

test('voices/VOICES.json defines exactly two signature voices (one male, one female)', () => {
  assert.equal(voicesDoc.voices.length, 2);
  const genders = new Set(voicesDoc.voices.map((v) => v.gender));
  assert.deepEqual([...genders].sort(), ['female', 'male']);
  for (const v of voicesDoc.voices) {
    for (const k of ['voice', 'reference_id', 'gender', 'tone', 'pace', 'best_for', 'emotion_tag_notes']) {
      assert.ok(v[k], `${v.voice} missing ${k}`);
    }
    assert.match(v.reference_id, /^[0-9a-f]{32}$/);
    assert.ok(Array.isArray(v.emotion_tags) && v.emotion_tags.length >= 2);
  }
});

test('adrian and sarah pass with valid reason', () => {
  assert.deepEqual(checkVoice({ voice: 'adrian', voice_choice_reason: 'Steady baritone fits senior secondary calculus derivation.' }, voicesDoc).errors, []);
  assert.deepEqual(checkVoice({ voice: 'sarah', voice_choice_reason: 'Warm engaged tone fits junior secondary algebra and teaser.' }, voicesDoc).errors, []);
});

test('missing, non-signature, and short reason fail', () => {
  assert.ok(checkVoice({}, voicesDoc).errors.length >= 2);
  assert.ok(checkVoice({ voice: 'jordan', voice_choice_reason: 'long enough reason here for testing' }, voicesDoc).errors.length);
  assert.ok(checkVoice({ voice: 'ethan', voice_choice_reason: 'long enough reason here for testing' }, voicesDoc).errors.length);
  assert.ok(checkVoice({ voice: 'sarah', voice_choice_reason: 'nice' }, voicesDoc).errors.length);
});

test('teaser voice mismatch fails', () => {
  assert.ok(
    checkVoice(
      { voice: 'sarah', teaserVoice: 'adrian', formats: { teaser: [] }, voice_choice_reason: 'Warm explainer suits junior secondary algebra' },
      voicesDoc,
    ).errors.length,
  );
});
