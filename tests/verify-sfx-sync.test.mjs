import test from 'node:test';
import assert from 'node:assert/strict';
import { verifySfxSync } from '../scripts/verify-sfx-sync.mjs';

const baseMixReport = {
  duration: 94.2,
  final_lufs: -14.27,
  true_peak_dbfs: -2.72,
  music_vs_voice_speech_db: -22.82,
  sfx_peak_dbfs: -21.0,
  sfx_vs_voice_peak_db: -19.0,
  sfx_events: 2,
  errors: [],
};

const baseMixPlan = {
  slug: 'demo',
  format: 'long',
  scenes: [
    { actions: [{ keys: [{ sfx: 'paper' }, { sfx: 'none' }] }] },
    { actions: [{ keys: [{ sfx: 'stroke' }] }] },
  ],
};

const baseSync = [
  { scene: 0, key: { sfx: 'paper' }, offsetMs: -193, ok: true },
  { scene: 0, key: { sfx: 'none' }, offsetMs: -200, ok: true },
  { scene: 1, key: { sfx: 'stroke' }, offsetMs: -60, ok: true },
];

const baseMotion = {
  impactsKept: 2,
  kineticWordsTotal: 6,
  avgEnergyScore: 70,
  longestStillnessSec: 3.1,
  scenes: [
    { scene: 0, transition: 'originIris' },
    { scene: 1, transition: 'none' },
  ],
};

test('verifySfxSync passes when mix levels and SFX cue sync are inside targets', () => {
  const res = verifySfxSync({ mixPlan: baseMixPlan, mixReport: baseMixReport, syncReport: baseSync, motionReport: baseMotion });
  assert.equal(res.ok, true);
  assert.equal(res.mix.plannedExplicitSfx, 2);
  assert.equal(res.mix.intentionalSilenceKeys, 1);
  assert.equal(res.sync.sfxKeyCues, 2);
  assert.deepEqual(res.sync.sfxOffsetsMs, { count: 2, minMs: -193, maxMs: -60, medianMs: -126 });
});

test('verifySfxSync flags loud SFX, bad LUFS, and out-of-window SFX cues', () => {
  const badMix = { ...baseMixReport, final_lufs: -10.5, sfx_peak_dbfs: -12.0, sfx_vs_voice_peak_db: -8.0 };
  const badSync = [{ ...baseSync[0], ok: false, offsetMs: -420 }, baseSync[1], baseSync[2]];
  const res = verifySfxSync({ mixPlan: baseMixPlan, mixReport: badMix, syncReport: badSync, motionReport: baseMotion });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.startsWith('final_lufs:')));
  assert.ok(res.errors.some((e) => e.startsWith('sfx_peak_dbfs:')));
  assert.ok(res.errors.some((e) => e.startsWith('sfx_vs_voice_peak_db:')));
  assert.ok(res.errors.some((e) => e.startsWith('sfx_motion_sync:')));
});
