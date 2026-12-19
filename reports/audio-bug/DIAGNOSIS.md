# D1 Forensic Diagnosis — Music Dropout and Restart Bug

## Executive Summary
Victor reported: *"The ambient background music sometimes cuts out when the video moves to a new scene, and then either comes back or restarts from the beginning."*

We reproduced this directly on the two latest final renders (`the-garden-path-parser` run `50472846389` and `fold-test-symmetry` run `50476208797`), plus all 8 `public/music/*.mp3` files and `scripts/mixer.py` / `scripts/audio-assets.py`.

**Root cause (primary + compounding secondary causes):**
1. **Primary — `musicMute: true` and aggressive `-12 dB` dips slam the bed to dead silence (`-40 dB` gain / `-75 to -78.5 dBFS` mix RMS) across entire scenes.**
   - In `the-garden-path-parser` (`50472846389`), **scene 4** (`24.1–31.2 s`) and **scene 10** (`62.8–68.3 s`) set `"musicMute": true`, causing `music_gain_curve()` to slam music to `-40.0 dB` for the entire scene. `ffmpeg silencedetect` and 100 ms RMS analysis measured **2.50 s dead silence at `29.00–31.50 s`** (min `-78.5 dBFS`, spilling `0.30 s` into scene 5) and **2.10 s dead silence at `66.50–68.60 s`** (min `-78.2 dBFS`, spilling `0.30 s` into scene 11). Scene 7 also dropped to `-51.5 dBFS` (`44.80–45.40 s`) due to stacked `impact: "reveal"` (`-6 dB`) + `rule: "punch"` (`-12 dB`) + speech ducking (`-3 dB`).
   - In `fold-test-symmetry` (`50476208797`), **scene 2** (`12.4–17.1 s`) set `"musicMute": true`, producing **1.80 s dead silence at `15.60–17.40 s`** (min `-76.3 dBFS`, spilling `0.30 s` into scene 3). Scene 11 dropped to `-46.6 dBFS` (`67.30–68.00 s`) from `impact: "mistake"` + `rule: "punch"` (`-12 dB`).
   - Both `mix-report.json` files confirm `"music_gain_db": {"min": -40.0, "max": 2.8/2.9}` — a **43 dB swing**.
2. **Secondary — Per-mood-segment `build_bed()` switching + broken overlapping crossfade math.**
   - `scripts/mixer.py` splits the timeline into mood segments (`segs`) and calls `build_bed()` separately for every segment. In `the-garden-path-parser` (99.4 s) it switched **7 times** (`curious-1 → tense-1 → curious-1 → tense-1 → curious-1 → calm-1 → resolve-1 → calm-1`); in `fold-test-symmetry` (94.2 s) it switched **6 times** (`curious-0 → resolve-0 → curious-0 → tense-0 → curious-0 → tense-0 → calm-0`). Switching away from `curious` and back creates an audible track reset/jump across scenes.
   - Worse, the crossfade window math was asymmetric and non-unity: incoming segment `si` wrote `sin(0..π/2)` on `[a-k, a]` while outgoing `si-1` wrote `cos(0..π/2)` on `[a, a+k]`, so at `t = a` BOTH segments are at gain `1.0` (**+3.01 dB combined power bump**).
3. **Secondary — Loop seam discontinuities & non-bar durations in `public/music/*.mp3`.**
   - All 8 MP3 beds are `72.036 s` (36 ms encoder padding past `72.0 s`) at `32000 Hz` (requiring resample to `48000 Hz`).
   - `make_track()` folded the tail at `dur = 72.0 s` *before* applying `lowpass`, `highpass`, and feedback delay, and `72.0 s` is not an integer multiple of bars for BPMs `62/70/74/84`.
   - Measured single-sample seam jump at wrap: `calm-1.mp3 = 0.1109 FS` (audible click), `tense-1.mp3 = 0.0490 FS`, `curious-0.mp3 = 0.0414 FS`, `calm-0.mp3 = 0.0271 FS`.
4. **Secondary — Slow linear head/tail fades.**
   - Linear 2.0 s fade-in from 0 caused `0.30 s` silence at `0.00–0.30 s` in both lessons (`-67.2` / `-70.7 dBFS`).
   - Linear 3.0 s fade-out to 0 caused `0.70–2.00 s` silence at the end (`-70.6` / `-69.2 dBFS`).

## Plausible Causes Tested (Full Checklist)
| # | Plausible cause | Verdict | Evidence |
|---|---|---|---|
| 1 | Music `<Audio>` mounted inside scenes / `<Sequence>` | **Ruled out** | Zero `<Audio>` tags in `engine/`; audio mixed offline in `scripts/mixer.py` since G7 |
| 2 | `Series` / `TransitionSeries` overlaps | **Ruled out** | Audio not rendered inside Remotion |
| 3 | Music file shorter than video & not looped | **Partially guilty (seam)** | `public/music/*.mp3` are `72.036 s` (< 94–99 s videos); `build_bed` loops them, but tracks have MP3 padding + seam clicks up to `0.1109 FS` |
| 4 | `startFrom`/`endAt`/trim or `loop` wrong | **Ruled out** | Not using Remotion `<Audio>` |
| 5 | Volume envelope / ducking returning zero, `-40 dB` or NaN | **CONFIRMED (Primary)** | `musicMute: true` → `-40 dB` (min `-78.5 dBFS`); `countdown` → `-40 dB`; `punch`/`mistake` → `-12 dB`; `reveal` → `-6 dB`; linear 2 s/3 s fades |
| 6 | Render chunking / concurrency splitting audio | **Ruled out** | Video is rendered silent; audio is built in one pass |
| 7 | Per-scene audio renders concatenated with gaps | **Ruled out for music** | Voice is placed per scene offset; music is built separately |
| 8 | Sample-rate or channel mismatch | **Minor contributing** | Music MP3s are `32000 Hz` stereo (resampled by ffmpeg); SFX & mix are `48000 Hz` |
| 9 | Final mux step truncating / mis-offsetting music | **Ruled out** | `gp-mix.wav` = `99.40 s`, `fs-mix.wav` = `94.23 s`, exact match to video frame sums |
| 10 | Music generated per scene instead of once | **CONFIRMED (Secondary)** | `build_bed()` called **per mood segment** (7–8 segments per 95 s video) with broken non-unity crossfade (+3.01 dB bump) |
| 11 | Scene durations not summing to composition length | **Ruled out** | Both `_scene_offsets()` and `render.mjs` use `round(s.seconds * 30)` |
| 12 | Music generator loop point bug | **CONFIRMED (Secondary)** | `dur=72.0 s` not an integer bar count; filters/delay run *after* tail fold; MP3 padding leaves `0.036 s` excess and clicks up to `0.1109 FS` |

## Artifacts
- `analysis.json` — full RMS dropout list, scene correlation, music seam jumps, and cross-correlation measurements.
- `garden-path-waveform.png` — waveform visualization of `the-garden-path-parser` (`50472846389`).
- `fold-test-symmetry-waveform.png` — waveform visualization of `fold-test-symmetry` (`50476208797`).
