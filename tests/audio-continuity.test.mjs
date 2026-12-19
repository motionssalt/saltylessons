import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function writeToneWav(filePath, durationSec, sr = 16000, segments = null) {
  const n = Math.floor(durationSec * sr);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let amp = 0.14;
    if (segments) amp = segments(t);
    // Slowly evolving harmonic bed so non-loop windows do not self-correlate
    const f = 196 + 38 * Math.sin(t * 0.21) + 17 * Math.cos(t * 0.13);
    const val = amp * (0.65 * Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * (f * 1.498 + 0.4 * Math.sin(t * 0.3)) * t));
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(val * 32767))), 44 + i * 2);
  }
  writeFileSync(filePath, buf);
}

test('no Remotion scene component mounts <Audio> tags (offline mixer invariant)', () => {
  const files = readdirSync('engine').filter((f) => /\.(jsx?|mjs|tsx?)$/.test(f));
  for (const f of files) {
    const src = readFileSync(join('engine', f), 'utf8');
    assert.doesNotMatch(src, /<Audio[\s>]/, `engine/${f} must never mount <Audio>`);
  }
});

test('continuity gate passes continuous 14-scene / 4-chunk bed and flags dropouts & restarts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'salty-cont-'));
  try {
    const good = join(dir, 'good.wav');
    const drop = join(dir, 'drop.wav');
    const restart = join(dir, 'restart.wav');
    const plan = join(dir, 'plan.json');
    const dur = 84; // 14 scenes x 6 s (4 chunks)
    const scenes = Array.from({ length: 14 }, (_, i) => ({ seconds: 6, mood: i % 2 ? 'tense' : 'curious' }));
    writeFileSync(plan, JSON.stringify({ fps: 30, music: { enabled: true, mood: 'curious' }, scenes }));

    writeToneWav(good, dur, 16000, (t) => (t > dur - 1.5 ? 0.14 * Math.max(0, (dur - t) / 1.5) : 0.14));
    const okOut = execFileSync('python3', ['scripts/check-audio-continuity.py', '--music-stem', good, '--mix', good, '--plan', plan], { encoding: 'utf8' });
    const okJson = JSON.parse(okOut);
    assert.equal(okJson.ok, true, okOut);

    // Inject an unplanned 2 s dropout across a scene boundary (t=24..26)
    writeToneWav(drop, dur, 16000, (t) => (t >= 24 && t <= 26 ? 0.0001 : t > 23.9 && t < 24 ? 0.14 * (24 - t) / 0.1 : t > 26 && t < 26.1 ? 0.14 * (t - 26) / 0.1 : 0.14));
    assert.throws(() => {
      execFileSync('python3', ['scripts/check-audio-continuity.py', '--music-stem', drop, '--plan', plan], { stdio: 'pipe' });
    });

    // Inject an unplanned restart (identical 4..9s motif replayed at t=30..35s)
    const sr = 16000;
    const raw = readFileSync(good);
    const copy = Buffer.from(raw);
    const srcStart = 44 + 4 * sr * 2;
    const dstStart = 44 + 30 * sr * 2;
    raw.copy(copy, dstStart, srcStart, srcStart + 5 * sr * 2);
    writeFileSync(restart, copy);
    assert.throws(() => {
      execFileSync('python3', ['scripts/check-audio-continuity.py', '--music-stem', restart, '--plan', plan], { stdio: 'pipe' });
    });

    // Same dropout declared in plannedSilences MUST pass
    const planOk = join(dir, 'plan-planned.json');
    writeFileSync(planOk, JSON.stringify({
      fps: 30,
      music: { enabled: true, mood: 'curious', plannedSilences: [{ startSec: 24, endSec: 26, reason: 'planned pause' }] },
      scenes,
    }));
    const plannedOut = execFileSync('python3', ['scripts/check-audio-continuity.py', '--music-stem', drop, '--mix', drop, '--plan', planOk], { encoding: 'utf8' });
    assert.equal(JSON.parse(plannedOut).ok, true, plannedOut);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
