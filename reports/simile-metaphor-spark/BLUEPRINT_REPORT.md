# Blueprint vs. Video Verification Report — `simile-metaphor-spark` (`long`)

**Title:** Similes & Metaphors: Painting Pictures With Words  
**Level:** Primary school (English / Figurative Language)  
**Signature Voice:** `sarah` (Fish Audio `s3-pro-free`, pure 8/8 chunks, 0 Gemini fallback)  
**Draft Progression:** `draft-1` (`50404053310`, 5.76 render min) → `draft-2` (`50405654130`, 6.51 render min) → `draft-3` (`50407155771`, 5.38 render min, 8/8 TTS cache hits) → **`draft-4`** (`50408520342`, 6.93 render min, 8/8 TTS cache hits)  
**Frame Grabs:** `reports/simile-metaphor-spark/beats/long/B001..B008-{start,mid,end}.jpg` (24 frames)

---

## Beat Summary

| Metric | Count |
| --- | --- |
| Total planned in blueprint | **8** (`B001`–`B008`) |
| Built | **8** (`0` remaining `planned`) |
| Verified against draft-4 frames | **8** |
| Substituted (`deviations.json`) | **0** (`0%`, budget `<= 10%`) |
| New reusable engine helper added | **1** (`ComparisonBridge` in `engine/visuals.jsx`) |

---

## Draft-4 Quality & Audio Metrics

- **Duration:** `134.6 s` (`2:15`), `254` words (`131.4 WPM`, `ratio: 1.12` vs `T_expected: 120.4 s`)
- **Voice & Mix:** `voice_lufs: -14.01`, `final_lufs: -14.03`, `true_peak_dbfs: -1.87`, `music_vs_voice_speech_db: -22.32`, `sfx_peak_dbfs: -20.5` (`28` SFX events), `errors: []`
- **Word-level Forced Alignment (`whisper`):** `36/36` cues passed (`0` failures)
- **Phone Blur Check:** `24/24` frames crisp (`min_edge_p95: 81.74`, `min_contrast: 105`, `failures: []`)
- **Visual Review (`visual-review.mjs`):** `0` errors across `8` scenes / `16` boxes

## Round 4 Motion-Energy Summary (`simile-metaphor-spark-long-motion-report.json`)

- **Average Energy Score:** `45 / 100`
- **Longest Stillness:** `14.12 s` (closing serene exhale `S7 Bright Pictures`)
- **Kinetic Words:** `34` · **Pulses:** `22` · **Impact Shakes:** `1` kept / `0` dropped
- **Scene Breakdown:**
  - `S0 Plain To Vivid` (`46`, `pushIn`, `matchCut`, stillness `5.07 s`)
  - `S1 The Simile Bridge` (`50`, `pullBack`, `slideLeft`, stillness `11.35 s`)
  - `S2 Another Simile Bridge` (`73`, `pan`, `zoomThrough`, stillness `5.08 s`)
  - `S3 Fuse In 3D Space` (`55`, `pushIn`, `matchCut`, stillness `4.77 s`)
  - `S4 One Spotlight Beam` (`35`, `pullBack`, `wipe`, stillness `11.90 s`)
  - `S5 Two-Second Test` (`43`, `followActive`, `slideLeft`, stillness `6.50 s`)
  - `S6 Pick Your Spark` (`28`, `pullBack`, `matchCut`, stillness `5.80 s`)
  - `S7 Bright Pictures` (`28`, `pullBack`, `slideLeft`, stillness `14.12 s`)

---

## Cold Second-Look Comparison (`BLUEPRINT.md` vs. Rendered Beat Frames)

| Beat | Blueprint Intent | Cold Observation & Fixes Across Drafts 1–3 | Draft-4 Verification | Status |
| --- | --- | --- | --- | --- |
| **B001** | Quiet sentence brightening with kinetic headline `Paint with words` | Crisp in draft-1/2: warm terracotta `Paint` and cobalt `fast.` accents balanced nicely | Clean, balanced, readable | `verified` |
| **B002** (`extreme`) | `RUNNER` and `LIGHTNING` medallions joined by live-drawn golden `LIKE` suspension arch | Arch, cables, keystone badge, and `Simile: glowing LIKE bridge` headline crisp from draft-1 | Unclipped, high contrast | `verified` |
| **B003** | Bridge swaps smoothly to `LAUGH` and `WATER` linked by `AS` keystone | Clean editorial swap with `AS works just like LIKE` overhead | Crisp, balanced | `verified` |
| **B004** (`extreme`) | Two angled 3D rays swinging collinearly together into one unified bolt | Cobalt and terracotta 3D rays converge cleanly onto one axis under `Runner = Lightning` | Sharp 3D convergence, readable labels | `verified` |
| **B005** | Fused `RUNNER = LIGHTNING` pair glowing beneath warm terracotta spotlight cone | Draft-1 bug: `curSep = boxW * 0.34` caused `=` badge to overlap letters. Fixed to `boxW * 0.56` (`boxW` max `360`) | Zero overlap; crisp `=` badge between medallions | `verified` |
| **B006** (`extreme`) | Steady test sentence, rose-crossed `LIKE?`/`AS?` checks, fused `CLASSROOM = BEEHIVE` verdict | Draft-1 overlap fixed by `boxW * 0.56`. Draft-2 top line touched spotlight bar; draft-3 shrank `h=0.39` which brought `LIKE?`/`AS?` near box tops. Draft-4 restored `h=0.44` at `y=0.29` with sentence at `y=0.08` | Clear gap above spotlight bar, clear gap between `LIKE?`/`AS?` and medallions, zero letter overlap | `verified` |
| **B007** (`extreme`) | Split showcase pairing arched `SIMILE` bridge (left) with fused `METAPHOR` spotlight (right) | Draft-2 bug: spotlight top lamp bar (`Math.max(24, h * 0.08)`) struck straight across `METAPHOR` caption (`y=48`). Fixed via caption-aware `spotTopY = caption ? Math.max(92, h * 0.16) : Math.max(24, h * 0.08)` | Zero strikethrough; symmetrical crisp side-by-side showcase | `verified` |
| **B008** | Quiet closing exhale `Bright moving pictures` on open cream canvas | Balanced typography with generous whitespace and bottom clearance | Crisp and serene | `verified` |

---

## Remaining Minor Weak Spots (Honest Note)

- `S7 Bright Pictures` carries `longestStillnessSec: 14.12 s` (`energyScore: 28`), holding intentionally still during the quiet closing storybook sentence.
- `S1 The Simile Bridge` (`11.35 s`) and `S4 One Spotlight Beam` (`11.90 s`) hold settled visuals longer than the `3.5 s` ideal kinetic target while narration elaborates on each definition; all key cues land on exact words (`36/36` sync pass).
- On `S6 Pick Your Spark` left column (`SIMILE`), the narrow box compresses the quadratic arch slightly behind the `LIKE / AS` pill; both remain clearly readable.
