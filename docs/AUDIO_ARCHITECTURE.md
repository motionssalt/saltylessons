# Audio Architecture — One Continuous Bed

## Rule
**Every SaltyLessons video has exactly one continuous master music bed, built offline outside Remotion, and never owned by any scene.**

Scene components (`engine/*.jsx`) **never** mount `<Audio>` tags or control audio lifecycles. Visual renders are always **silent**. `scripts/mixer.py` assembles the voice track, the single continuous music bed, and SFX offline at `48000 Hz`, measures loudness and continuity, writes both the final mix (`<base>-mix.wav`) and isolated music stem (`<base>-music.wav`), and `scripts/render.mjs` muxes `<base>-mix.wav` onto the silent MP4.

## How the Continuous Music Bed Works
1. **Single master bed by default.** One track (`music.mood`, `music.variant`) runs uninterrupted for the full lesson duration `N` samples. Rapid per-scene `mood` changes are ignored by default so scenes cannot cause track restarts or swaps.
2. **Planned section changes (optional).** If a lesson genuinely wants a musical arc change (e.g., act 1 → act 2 → resolution), declare `music.sections: [{ startSec, mood, variant? }]` (minimum 15 s per section) or set `music.allowMoodSwitches: true` (segments shorter than `12 s` are automatically merged). Transitions use a **symmetric equal-power crossfade** (`cos(θ)` outgoing, `sin(θ)` incoming on the **exact same `[t - xf/2, t + xf/2]` window** so `cos² + sin² = 1.0` everywhere — zero power bump, zero dip).
3. **Seamless beat-aligned looping.** When a video is longer than the source bed, `build_bed()` trims leading/trailing encoder padding silence (`< -60 dBFS`) and tiles copies using symmetric equal-power crossfades (`xf = 4.0 s`), guaranteeing click-free continuity at every wrap point. `scripts/audio-assets.py` generates tracks at `48000 Hz` with exact integer bar durations and runs filtering/delay *before* tail folding.
4. **No unplanned dropouts.**
   - `musicMute: true` and `countdown` no longer hard-mute music to `-40 dB`. They apply a gentle **tension dip (`-6.0 dB`)** so the room never drops into dead silence.
   - `rule: "punch"` and `impact: "mistake"` dip `-4.5 dB` (was `-12.0 dB`).
   - `impact: "reveal" | true` dips `-3.0 dB` (was `-6.0 dB`).
   - Outside explicit `music.plannedSilences` (array of `{ startSec, endSec, reason }` declared in the blueprint/lesson) and the final `2.0 s` cosine tail fade, the music gain envelope is **clamped above `-9.0 dB`** relative to nominal bed level.
   - Opening fade-in is a brisk `0.4 s` raised cosine so music is already audible inside the first second; closing fade-out is a gentle `2.0 s` cosine.
5. **Focus moments & SFX.** Focus moments (D3) trigger synced subtle SFX cues (`hit`, `chime`, `tick`, `paper`) aligned to the narration word cue — never muting the music bed.
6. **Loudness & safety targets (unchanged).**
   - Voice: `-14.0 ± 1.0 LUFS` mono, high-pass `80 Hz`.
   - Music under speech: `-27.0` to `-20.0 dB` vs voice (ducks `-3 dB` under speech, swells `+3 dB` in pauses `>= 1.5 s`).
   - Foley peak: `-40.0` to `-20.0 dBFS`.
   - Final programme: `-15.5` to `-12.5 LUFS`, true peak `<= -1.0 dBTP`.

## Automated Audio Continuity Gate
`scripts/check-audio-continuity.py` runs automatically in `scripts/render.mjs` (and standalone on any rendered release) on **both**:
1. The isolated music stem (`<base>-music.wav`):
   - Duration covers video duration (`|Δ| <= 0.10 s`).
   - Music present within the first second (`RMS[0.4..1.4 s] > -48 dBFS`).
   - **Zero unplanned dropouts**: no `500 ms` window drops below `max(-52 dBFS, median_active_rms - 16 dB)` outside `plannedSilences` and the final `2.5 s` fade.
   - **Zero unplanned restarts**: normalized cross-correlation of the opening excerpt (`t = 4.0..7.0 s`) against non-loop positions stays `< 0.72` (exempting declared loop multiples and `body replay` seams).
   - **Zero seam clicks**: max single-sample jump `< 0.08 FS`.
2. The final MP4 / mix audio (`<slug>-<format>.mp4` or `<base>-mix.wav`):
   - Duration matches video (`|Δ| <= 0.15 s`).
   - Zero dead-silence dropouts (`< -46 dBFS` for `>= 0.5 s`) outside `plannedSilences` and the final `2.2 s` tail.

## Why Scenes Must Never Own Music
- Remotion mounts/unmounts scene subtrees at cut boundaries; any `<Audio>` inside a scene restarts or drops out on transition, seek, or concurrency split.
- Mixing offline into a single WAV guarantees visual complexity (3D, shaders, camera blur, focus glows, chunk previews) can never glitch, stutter, or cut the music.
