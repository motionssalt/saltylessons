# Measured SFX-to-Motion Sync & Mix Verification — `fold-test-symmetry`

**Release:** `lesson-fold-test-symmetry-50476208797-1`  
**Format:** `long`  
**Duration:** `94.233 s`  
**Overall:** PASS

## Checks

| Check | Result | Measured Detail |
| --- | --- | --- |
| `final_lufs` | PASS | measured -14.27 LUFS (target -15.5..-12.5) |
| `true_peak_dbfs` | PASS | measured -2.72 dBTP (limit <= -1) |
| `music_vs_voice_speech_db` | PASS | measured -22.82 dB under speech (target -27..-20) |
| `sfx_peak_dbfs` | PASS | measured -21 dBFS (limit <= -20) |
| `sfx_vs_voice_peak_db` | PASS | measured -19 dB vs voice peak (limit <= -15) |
| `mix_errors` | PASS | 0 errors |
| `sfx_events_present` | PASS | rendered 15 SFX events vs 12 explicit cues in mix-plan |
| `all_sync_cues_in_window` | PASS | 55/55 cues inside rule windows |
| `sfx_motion_sync` | PASS | 12/12 SFX-keyframe cues synced (-213..-60 ms, median -196 ms) |

## SFX Breakdown

- Explicit SFX cues in `mix-plan.json`: **12** (`stroke`: 3, `paper`: 4, `hit`: 2, `tick`: 3)
- Intentional silent keyframes (`sfx: "none"`): **7**
- Total rendered SFX events in `mix-report.json`: **15** (explicit cues plus impact/accent hits)
- Word-synced SFX cue offsets: min **-213 ms**, max **-60 ms**, median **-196 ms**
- Boundaries: **6** scene transitions (incl. opener), **10** continuations with `transition: "none"`
