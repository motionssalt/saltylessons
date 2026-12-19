# Measured SFX-to-Motion Sync & Mix Verification — `the-garden-path-parser`

**Release:** `lesson-the-garden-path-parser-50543937930-1`  
**Format:** `long`  
**Duration:** `99.4 s`  
**Overall:** PASS

## Checks

| Check | Result | Measured Detail |
| --- | --- | --- |
| `final_lufs` | PASS | measured -14.22 LUFS (target -15.5..-12.5) |
| `true_peak_dbfs` | PASS | measured -2.85 dBTP (limit <= -1) |
| `music_vs_voice_speech_db` | PASS | measured -23.04 dB under speech (target -27..-20) |
| `sfx_peak_dbfs` | PASS | measured -20.5 dBFS (limit <= -20) |
| `sfx_vs_voice_peak_db` | PASS | measured -18.5 dB vs voice peak (limit <= -15) |
| `mix_errors` | PASS | 0 errors |
| `sfx_events_present` | PASS | rendered 17 SFX events vs 14 explicit cues in mix-plan |
| `all_sync_cues_in_window` | PASS | 50/50 cues inside rule windows |
| `sfx_motion_sync` | PASS | 14/14 SFX-keyframe cues synced (-213..-60 ms, median -196 ms) |

## SFX Breakdown

- Explicit SFX cues in `mix-plan.json`: **14** (`paper`: 3, `tick`: 6, `stroke`: 2, `hit`: 2, `chime`: 1)
- Intentional silent keyframes (`sfx: "none"`): **2**
- Total rendered SFX events in `mix-report.json`: **17** (explicit cues plus impact/accent hits)
- Word-synced SFX cue offsets: min **-213 ms**, max **-60 ms**, median **-196 ms**
- Boundaries: **6** scene transitions (incl. opener), **10** continuations with `transition: "none"`
