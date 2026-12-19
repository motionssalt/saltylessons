# Fix Round 8 Revert Proof (`the-garden-path-parser`)

- **Baseline commit:** `0f75c36` (Round 6 closeout)
- **Original Round 6 Release:** `lesson-the-garden-path-parser-50472846389-1`
  <https://github.com/motionssalt/saltylessons/releases/tag/lesson-the-garden-path-parser-50472846389-1>
- **Reverted Round 8 Release:** `lesson-the-garden-path-parser-50543937930-1` (commit `92d0033`, `6.25 min`)
  <https://github.com/motionssalt/saltylessons/releases/tag/lesson-the-garden-path-parser-50543937930-1>

## Visual Frame Comparison (1920×1080)

| Timestamp | SSIM | PSNR (dB) | Side-by-Side |
| --- | --- | --- | --- |
| `3 s` | `1.000000` | `inf` | `compare_t3s.png` |
| `15 s` | `0.996635` | `49.43` | `compare_t15s.png` |
| `30 s` | `0.999994` | `78.77` | `compare_t30s.png` |
| `48 s` | `1.000000` | `inf` | `compare_t48s.png` |
| `68 s` | `1.000000` | `inf` | `compare_t68s.png` |
| `88 s` | `0.996645` | `48.18` | `compare_t88s.png` |

Canvas background luma is `243` (`#FAF7F2` warm cream paper) across all 24 blur-checked frames, with `min_contrast: 149.0` matching the original exactly and `0` failures. The minor `0.9966` SSIM delta at `15 s` / `88 s` reflects 1-frame (`0.03 s`) alignment jitter (`crew`: `2.933 -> 2.967`) and H.264 encode variance.

## Motion & Gate Comparison

| Metric | Original Round 6 | Reverted Round 8 |
| --- | --- | --- |
| `impactsKept` / `impactsDropped` | `2` / `1` | `2` / `1` |
| `pulses` | `5` | `5` |
| `avgEnergyScore` | `66` | `66` |
| `kineticWordsTotal` | `10` | `10` |
| `longestStillnessSec` | `4.33` | `4.33` |
| `visual-review` errors / warnings | `0` / `0` | `0` / `0` |
| `blur-check` failures / `min_contrast` | `0` / `149.0` | `0` / `149.0` |
| `verify-sfx-sync.mjs` | `9/9` | `9/9` (`ok: true`) |

## Audio Continuity Proof (Round 7 D1 Music Fix Kept)

| Metric | Original Round 6 (`50472846389`) | Reverted Round 8 (`50543937930`) |
| --- | --- | --- |
| `music_architecture` | legacy per-scene swaps | `continuous-single-bed` |
| `music_tracks` | 8 track swaps (`curious-1`, `tense-1`, ...) | `["curious-1"]` |
| `music_gain_db.min` / `max` | `-40.0` / `+2.8` dB | `-6.0` / `+2.8` dB |
| `music_stem` dropouts | N/A (buggy) | `0` |
| `final_mix` dropouts | N/A (buggy) | `0` |
| `max_sample_jump_fs` | N/A | `0.0142` |
| `restart_check` (`max_xcorr`) | N/A | `flagged: false` (`0.314`) |
| `final_lufs` / `true_peak_dbfs` | `-14.2` / `-2.99` | `-14.22` / `-2.85` |
| `music_vs_voice_speech_db` | `-24.6` | `-23.04` |
| `sfx_peak_dbfs` | `-20.5` | `-20.5` |

**Conclusion:** Visuals, cream palette, motion timing, and quality gates match Round 6 baseline `0f75c36` with zero Round 7 style leftovers, while the D1 continuous single-bed music fix eliminates all dropouts and track restarts across scene changes.
