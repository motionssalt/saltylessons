#!/usr/bin/env node
/**
 * verify-sfx-sync.mjs — Measure and verify SFX-to-motion sync and relative mix
 * levels from a rendered release's JSON reports (mix-plan, mix-report,
 * sync-report, motion-report).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIMITS = Object.freeze({
  finalLufsMin: -15.5,
  finalLufsMax: -12.5,
  truePeakMaxDbfs: -1.0,
  musicUnderVoiceMinDb: -27.0,
  musicUnderVoiceMaxDb: -20.0,
  sfxPeakMaxDbfs: -20.0,
  sfxVsVoicePeakMaxDb: -15.0,
});

function summarizeOffsets(values) {
  if (!values.length) return { count: 0, minMs: null, maxMs: null, medianMs: null };
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs = sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  return { count: sorted.length, minMs: sorted[0], maxMs: sorted[sorted.length - 1], medianMs };
}

export function verifySfxSync({ mixPlan, mixReport, syncReport, motionReport }) {
  const errors = [];
  const checks = [];

  const check = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!ok) errors.push(`${name}: ${detail}`);
  };

  // 1. Mix report loudness & relative level checks
  const lufs = mixReport?.final_lufs;
  check(
    'final_lufs',
    typeof lufs === 'number' && lufs >= LIMITS.finalLufsMin && lufs <= LIMITS.finalLufsMax,
    `measured ${lufs} LUFS (target ${LIMITS.finalLufsMin}..${LIMITS.finalLufsMax})`,
  );

  const tp = mixReport?.true_peak_dbfs;
  check(
    'true_peak_dbfs',
    typeof tp === 'number' && tp <= LIMITS.truePeakMaxDbfs,
    `measured ${tp} dBTP (limit <= ${LIMITS.truePeakMaxDbfs})`,
  );

  const musicRel = mixReport?.music_vs_voice_speech_db;
  check(
    'music_vs_voice_speech_db',
    typeof musicRel === 'number' && musicRel >= LIMITS.musicUnderVoiceMinDb && musicRel <= LIMITS.musicUnderVoiceMaxDb,
    `measured ${musicRel} dB under speech (target ${LIMITS.musicUnderVoiceMinDb}..${LIMITS.musicUnderVoiceMaxDb})`,
  );

  const sfxPeak = mixReport?.sfx_peak_dbfs;
  check(
    'sfx_peak_dbfs',
    typeof sfxPeak === 'number' && sfxPeak <= LIMITS.sfxPeakMaxDbfs,
    `measured ${sfxPeak} dBFS (limit <= ${LIMITS.sfxPeakMaxDbfs})`,
  );

  const sfxRel = mixReport?.sfx_vs_voice_peak_db;
  check(
    'sfx_vs_voice_peak_db',
    typeof sfxRel === 'number' && sfxRel <= LIMITS.sfxVsVoicePeakMaxDb,
    `measured ${sfxRel} dB vs voice peak (limit <= ${LIMITS.sfxVsVoicePeakMaxDb})`,
  );

  const mixErrors = Array.isArray(mixReport?.errors) ? mixReport.errors : [];
  check('mix_errors', mixErrors.length === 0, `${mixErrors.length} errors`);

  // 2. Planned SFX cues from mix-plan.json
  const plannedSfxTypes = {};
  let plannedActionSfx = 0;
  let plannedKeySfx = 0;
  let intentionalSilenceKeys = 0;
  for (const sc of mixPlan?.scenes ?? []) {
    for (const a of sc?.actions ?? []) {
      if (a?.sfx && a.sfx !== 'none') {
        plannedActionSfx++;
        plannedSfxTypes[a.sfx] = (plannedSfxTypes[a.sfx] ?? 0) + 1;
      }
      for (const k of a?.keys ?? []) {
        if (k?.sfx === 'none') {
          intentionalSilenceKeys++;
        } else if (k?.sfx) {
          plannedKeySfx++;
          plannedSfxTypes[k.sfx] = (plannedSfxTypes[k.sfx] ?? 0) + 1;
        }
      }
    }
  }
  const plannedExplicitSfx = plannedActionSfx + plannedKeySfx;
  const renderedSfxEvents = mixReport?.sfx_events ?? 0;
  check(
    'sfx_events_present',
    renderedSfxEvents >= plannedExplicitSfx && renderedSfxEvents > 0,
    `rendered ${renderedSfxEvents} SFX events vs ${plannedExplicitSfx} explicit cues in mix-plan`,
  );

  // 3. Word-level sync verification for all cues and SFX-bearing keyframes
  const syncItems = Array.isArray(syncReport) ? syncReport : [];
  const badSync = syncItems.filter((x) => x && x.ok === false);
  check(
    'all_sync_cues_in_window',
    syncItems.length > 0 && badSync.length === 0,
    `${syncItems.length - badSync.length}/${syncItems.length} cues inside rule windows`,
  );

  const sfxSyncEntries = syncItems.filter((x) => {
    const keySfx = x?.key && typeof x.key === 'object' ? x.key.sfx : null;
    return (keySfx && keySfx !== 'none') || (x?.sfx && x.sfx !== 'none');
  });
  const badSfxSync = sfxSyncEntries.filter((x) => x.ok === false);
  const sfxOffsets = sfxSyncEntries
    .map((x) => x.offsetMs)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));
  const sfxOffsetSummary = summarizeOffsets(sfxOffsets);
  check(
    'sfx_motion_sync',
    sfxSyncEntries.length >= plannedKeySfx && badSfxSync.length === 0,
    `${sfxSyncEntries.length - badSfxSync.length}/${sfxSyncEntries.length} SFX-keyframe cues synced (${sfxOffsetSummary.minMs}..${sfxOffsetSummary.maxMs} ms, median ${sfxOffsetSummary.medianMs} ms)`,
  );

  // 4. Transition sanity from motion-report.json
  const scenes = Array.isArray(motionReport?.scenes) ? motionReport.scenes : [];
  const transitionsUsed = scenes.filter((s) => s.transition && s.transition !== 'none').map((s) => ({ scene: s.scene, transition: s.transition }));
  const continuations = scenes.filter((s) => !s.transition || s.transition === 'none').length;

  return {
    ok: errors.length === 0,
    slug: mixPlan?.slug ?? null,
    format: mixPlan?.format ?? null,
    durationSec: mixReport?.duration ?? null,
    mix: {
      finalLufs: lufs,
      truePeakDbfs: tp,
      musicVsVoiceSpeechDb: musicRel,
      sfxPeakDbfs: sfxPeak,
      sfxVsVoicePeakDb: sfxRel,
      sfxEventsRendered: renderedSfxEvents,
      plannedExplicitSfx,
      intentionalSilenceKeys,
      plannedSfxTypes,
    },
    sync: {
      totalCues: syncItems.length,
      cuesOk: syncItems.length - badSync.length,
      sfxKeyCues: sfxSyncEntries.length,
      sfxKeyCuesOk: sfxSyncEntries.length - badSfxSync.length,
      sfxOffsetsMs: sfxOffsetSummary,
    },
    motion: {
      sceneCount: scenes.length,
      transitionsFired: transitionsUsed.length,
      continuationsNoTransition: continuations,
      transitions: transitionsUsed,
      impactsKept: motionReport?.impactsKept ?? null,
      kineticWordsTotal: motionReport?.kineticWordsTotal ?? null,
      avgEnergyScore: motionReport?.avgEnergyScore ?? null,
      longestStillnessSec: motionReport?.longestStillnessSec ?? null,
    },
    checks,
    errors,
  };
}

function toMarkdown(result, releaseTag = '') {
  const rows = result.checks
    .map((c) => `| \`${c.name}\` | ${c.ok ? 'PASS' : 'FAIL'} | ${c.detail} |`)
    .join('\n');
  const sfxTypes = Object.entries(result.mix.plannedSfxTypes)
    .map(([k, v]) => `\`${k}\`: ${v}`)
    .join(', ');
  return [
    `# Measured SFX-to-Motion Sync & Mix Verification — \`${result.slug}\``,
    '',
    ...(releaseTag ? [`**Release:** \`${releaseTag}\`  `] : []),
    `**Format:** \`${result.format}\`  `,
    `**Duration:** \`${result.durationSec} s\`  `,
    `**Overall:** ${result.ok ? 'PASS' : 'FAIL'}`,
    '',
    '## Checks',
    '',
    '| Check | Result | Measured Detail |',
    '| --- | --- | --- |',
    rows,
    '',
    '## SFX Breakdown',
    '',
    `- Explicit SFX cues in \`mix-plan.json\`: **${result.mix.plannedExplicitSfx}** (${sfxTypes || 'none'})`,
    `- Intentional silent keyframes (\`sfx: "none"\`): **${result.mix.intentionalSilenceKeys}**`,
    `- Total rendered SFX events in \`mix-report.json\`: **${result.mix.sfxEventsRendered}** (explicit cues plus impact/accent hits)`,
    `- Word-synced SFX cue offsets: min **${result.sync.sfxOffsetsMs.minMs} ms**, max **${result.sync.sfxOffsetsMs.maxMs} ms**, median **${result.sync.sfxOffsetsMs.medianMs} ms**`,
    `- Boundaries: **${result.motion.transitionsFired}** scene transitions (incl. opener), **${result.motion.continuationsNoTransition}** continuations with \`transition: "none"\``,
    '',
  ].join('\n');
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const args = process.argv.slice(2);
  const get = (flag) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : null;
  };
  const dir = get('--dir');
  const slug = get('--slug');
  const format = get('--format') || 'long';
  const releaseTag = get('--release') || '';
  const outJson = get('--out-json');
  const outMd = get('--out-md');
  if (!dir || !slug) {
    console.error('Usage: verify-sfx-sync.mjs --dir <reports-dir> --slug <slug> [--format long] [--release tag] [--out-json path] [--out-md path]');
    process.exit(2);
  }
  const readJson = (suffix) => JSON.parse(readFileSync(resolve(dir, `${slug}-${format}-${suffix}.json`), 'utf8'));
  const result = verifySfxSync({
    mixPlan: readJson('mix-plan'),
    mixReport: readJson('mix-report'),
    syncReport: readJson('sync-report'),
    motionReport: readJson('motion-report'),
  });
  if (outJson) {
    mkdirSync(dirname(resolve(outJson)), { recursive: true });
    writeFileSync(resolve(outJson), `${JSON.stringify(result, null, 2)}\n`);
  }
  if (outMd) {
    mkdirSync(dirname(resolve(outMd)), { recursive: true });
    writeFileSync(resolve(outMd), toMarkdown(result, releaseTag));
  }
  console.log(JSON.stringify({ slug: result.slug, ok: result.ok, checks: result.checks.length, errors: result.errors }, null, 2));
  process.exit(result.ok ? 0 : 1);
}
