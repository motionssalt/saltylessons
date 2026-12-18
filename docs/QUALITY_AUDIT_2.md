# Quality audit 2 (fix round 3, G1)

Measured on 2026-12-18 with `scripts/audit-video.py` (ffmpeg freezedetect, scene-change detection, silencedetect) against the latest released videos and their `lesson.json`.

## Measurements

| Lesson (long format) | Duration | Script words | WPM (total) | T_expected (App. A) | actual/expected | Longest static hold | Gaps >4.5 s between visual changes (start,len) |
|---|---|---|---|---|---|---|---|
| negative-times-negative | 65.7s | 133 | 121.5 | 83.6s | 0.79 | 6.6s | [[21.0, 5.8], [29.9, 5.2], [35.1, 4.9], [56.2, 5.7]] |
| your-youre | 54.1s | 119 | 131.9 | 73.9s | 0.73 | 5.9s | [[38.8, 5.9]] |
| differential-equations | 155.1s | 373 | 144.3 | 204.3s | 0.76 | 19.1s | [[12.0, 6.7], [28.0, 5.9], [37.4, 9.8], [51.9, 11.0], [68.8, 9.9], [78.7, 6.1], [99.1, 5.5], [110.1, 4.8]] |

Static-hold list (freezedetect, start s, length s): negative-times-negative: [[3.5, 1.5], [7.0, 4.3], [31.3, 3.9], [37.9, 2.1], [40.0, 2.6], [45.0, 2.3], [47.3, 4.0], [51.3, 2.7]]; your-youre: [[0.3, 2.3], [5.7, 2.6], [12.9, 1.8], [14.7, 2.6], [18.2, 2.7], [20.9, 4.6], [31.6, 3.0], [36.9, 1.9]]; differential-equations: [[0.3, 3.1], [7.0, 2.9], [12.1, 11.8], [28.0, 1.8], [37.3, 8.7], [46.0, 4.6], [51.9, 11.0], [62.9, 2.4]]

## Faults, timestamps and root causes

1. **Over-compression is an authoring and schema fault, not audio speed-up.** The "long" proof videos are 54 to 66 s with 119 to 133 words, and the differential-equations long video is 155 s with 373 words. Audio is never sped up (`voice.py` plays each Gemini clip at 1.0x and scene length = clip + pause). The squeeze happens before the engine: `lessons/lesson.schema.json` allows at most 4 `actions` and 8 `beats` per scene, 240 characters per beat and 500 per narration; `site/template.md` never states a word count or runtime, so agents condensed a long script into a few short scenes. Nothing compares the delivered script with the input script, and nothing checks duration. All three videos are below 0.85 x T_expected (ratios 0.73 to 0.79) even on their own short scripts.
2. **Narration and picture out of sync.** `scripts/voice.py` `resolve_anchor_offset` places an `at` cue by character ratio inside measured speech islands. That is an estimate of where a word falls, not a measured word time, and error grows with sentence length (typically 0.3 to 0.6 s on a 10-word clause). Actions without `at` are spread evenly across the beat (`j / len(beat_actions)`). No noun-lead, count-hit or punchline-lag rule exists, and scene cuts are not forced into silences. Whisper-style alignment was never used.
3. **Long static holds.** differential-equations has holds of 19.1 s and gaps over 4.5 s at 12.0, 28.0, 37.4, 51.9, 68.8, 78.7, 99.1, 110.1 s. Root cause: at most 4 actions per scene and one `start` per action, so a scene with 4 actions and 20 s of narration has nothing left to change. The engine has no ambient/secondary motion layer to fill gaps and no cadence check.
4. **Dark theme hard-coded.** `engine/board.jsx` sets navy `#0c1223` / `#080d1a` and a radial navy gradient; there are no design tokens, so a light theme cannot be switched on.
5. **Reuse of assets.** `engine/stories.jsx` exposes fixed props (`person`, `car`, `clock`, `scales`, `money`, `numberLine`) and lessons pick from them; the template tells agents to read `lessons/benchmark`, `motion-demo`, `library-demo` first, i.e. library-first design. No check compares scenes across lessons, and lesson content has no `unique_visual_metaphor` or `why_this_visual`.
6. **Sound.** SFX are synthetic WAVs in `sfx/` including `whoosh`; there is no music, no ducking and no loudness check (`verify-video.sh` checks streams only).
7. **Audio-to-visual offset at 10 sampled moments:** not measurable against word truth with the old pipeline because no word timestamps exist. G3 adds alignment and `scripts/check-sync.py` reports offsets per cue; the first G3 run on CI includes a measurement of the old released audio.

## Fix mapping
G2 script parser + duration gate; G3 alignment + sync check; G4 tokens + light theme; G5 motion presets + cadence check; G6 fresh-visual schema and reuse checks; G7 sound + loudness gate; G8/G9 renders.
