# Blueprint vs. Video Verification Report — `eigen-directions` (`long`)

**Title:** Eigenvectors: The Arrows That Refuse to Turn  
**Level:** College or university (Linear Algebra)  
**Signature Voice:** `adrian` (Fish Audio `s3-pro-free`, pure 12/12 chunks, 0 Gemini fallback)  
**Draft Reviewed:** `eigen-directions-draft-1` (run `50401152577`, 8.81 render min) → fixed & re-verified in **`eigen-directions-draft-2`** (run `50403568213`, 9.24 render min, 12/12 TTS cache hits)  
**Frame Grabs:** `reports/eigen-directions/beats/long/B001..B011-{start,mid,end}.jpg` (33 frames)

---

## Beat Summary

| Metric | Count |
| --- | --- |
| Total planned in blueprint | **11** (`B001`–`B011`) |
| Built | **11** (`0` remaining `planned`) |
| Verified against draft-2 frames | **11** |
| Substituted (`deviations.json`) | **0** (`0%`, budget `<= 10%`) |
| New reusable engine helpers added | **2** (`MatrixWarp` in `engine/visuals.jsx`, `vec.to2` + `matrixT` in `engine/scene3d.jsx`) |

---

## Draft-2 Quality & Audio Metrics

- **Duration:** `171.3 s` (`2:51`), `296` words (`119.3 WPM`, `ratio: 1.23` vs `T_expected: 139.1 s`)
- **Voice & Mix:** `voice_lufs: -14.03`, `final_lufs: -14.02`, `true_peak_dbfs: -1.89`, `music_vs_voice_speech_db: -22.66`, `sfx_peak_dbfs: -21.0` (`34` SFX events), `errors: []`
- **Word-level Forced Alignment (`whisper`):** `46/46` cues passed (`0` failures)
- **Phone Blur Check:** `24/24` frames crisp (`min_edge_p95: 82.03`, `min_contrast: 111`, `failures: []`)
- **Visual Review (`visual-review.mjs`):** `0` errors across `10` scenes / `25` boxes

## Round 4 Motion-Energy Summary (`eigen-directions-long-motion-report.json`)

- **Average Energy Score:** `49 / 100`
- **Longest Stillness:** `9.7 s` (improved from `12.13 s` in draft-1; sits inside worked-step `Factor And Solve` where equations hold steady for legibility)
- **Kinetic Words:** `24` · **Pulses:** `26` · **Impact Shakes:** `1` kept / `0` dropped
- **Scene Breakdown:**
  - `S0 Arrows On Paper` (`89`, `pushIn`, `matchCut`, stillness `2.63 s`)
  - `S1 Matrix Warps Space` (`59`, `zoomFocus`, `zoomThrough`, stillness `3.63 s`)
  - `S2 Two Stubborn Tracks` (`47`, `pushIn`, `zoomThrough`, stillness `8.20 s`)
  - `S3 Three-Dimensional Space` (`33`, `pushIn`, `slideLeft`, stillness `8.07 s`)
  - `S4 Why It Matters` (`73`, `pan`, `wipe`, stillness `4.06 s`)
  - `S5 Matrix Setup` (`33`, `pushIn`, `matchCut`, stillness `7.60 s`)
  - `S6 Set Determinant Zero` (`40`, `followActive`, `matchCut`, stillness `5.40 s`)
  - `S7 Factor And Solve` (`25`, `pullBack`, `zoomThrough`, stillness `9.70 s`)
  - `S8 Geometric Payoff` (`46`, `pushIn`, `matchCut`, stillness `6.52 s`)
  - `S9 Pure Stretching` (`41`, `pullBack`, `slideLeft`, stillness `6.89 s`)

---

## Cold Second-Look Comparison (`BLUEPRINT.md` vs. Rendered Beat Frames)

| Beat | Blueprint Intent | Draft-1 Cold Observation | Fix Applied & Draft-2 Verification | Status |
| --- | --- | --- | --- | --- |
| **B001** | Radial compass arrows blooming on clean drafting lattice under kinetic headline | Lattice & arrows rendered accurately but scaled ~2× too small inside box | Tightened `MatrixWarp` padding/unit scaling, enlarged box to `h=0.56`; draft-2 crisp and legible | `verified` |
| **B002** (`extreme`) | Live 2D matrix shear with frozen ghost rays & rose angular swing arcs beside `A = [[2,1],[1,2]]` | Warp + ghosts + rose arcs worked cleanly, but visual was smaller than hero scale | Enlarged box (`w=0.60, h=0.65`) & thickened strokes (`5 px` ordinary, `6→10 px` eigen); draft-2 sharp and unmistakable | `verified` |
| **B003** | Ordinary arrows dim; terracotta `3x` & cobalt `1x` rails ignite; `EIGENVECTORS` stamp | Cued on `Freeze` (`1.4 s`), end frame blank due to `beat-frames.sh` `-0.12 s` exit fade | Shifted cue to `Wait`, `beat-frames.sh` to `-0.50 s`, enlarged `3x`/`1x` labels to `44 px`; draft-2 settled frame shows stamp + both rails + `1x`/`3x` cleanly | `verified` |
| **B004** | Sunlit 3D cloud of 6 origin-anchored basis & eigenvector arrows | Cued on `three-dimensional` (`2.7 s`), leaving opening empty seconds | Shifted cue to `Move`, tuned `camDist: 5.0 → 4.55` & `axisLen: 1.9`; draft-2 fills stage cleanly | `verified` |
| **B005** (`extreme`) | Live 3D distortion twisting ordinary arrows off ghost rays while rigid steel rails stay collinear | Arrows interpolated cleanly in 3D; `end` frame faded out in draft-1 | Confirmed in draft-2: off-axis arrows visibly bend out of plane while terracotta/cobalt rails stay collinear under `Rigid steel rails` | `verified` |
| **B006** | Rotating bodies, vibrating bridges, principal axes editorial trio | Added spinning 3D torus flywheel around eigenvector axis; kinetic labels were staggered at different heights | Aligned all 3 kinetic phrases onto one crisp `y=0.55` baseline beneath the torus; draft-2 looks balanced and editorial | `verified` |
| **B007** | Steady `A = [[2,1],[1,2]]` and `Av = λv` with terracotta underline | `Av = λv` cued too late (`equals@12.9s`), still fading at end of scene | Shifted cue to `arrows` (`8.5 s`) + `pause: 1.3 s`; draft-2 shows complete crisp pair with terracotta underline | `verified` |
| **B008** | Determinant matrix with diagonal terracotta highlight + `(2-λ)^2 - 1 = 0` | Polynomial cued too late (`squared@8.5s`), barely started before cut | Shifted cue to `gives` (`6.4 s`) + `pause: 1.3 s`; draft-2 shows complete crisp derivation | `verified` |
| **B009** | Factored row `(3-λ)(1-λ)=0` + twin cobalt answers `λ1=3`, `λ2=1` | Answers appeared in final ~1.7 s with insufficient hold | Extended `pause: 2.2 s`; draft-2 shows clean symmetric twin cobalt eigenvalues settled cleanly | `verified` |
| **B010** | Clean perpendicular cross `3x` / `1x` with `Triple length, zero turn` | Cued on `numbers` (`3.0 s`), slightly small cross | Shifted cue to `step`, enlarged `MatrixWarp` (`w=0.80, h=0.59`); draft-2 crisp and joyful | `verified` |
| **B011** | Serene perpendicular cross + `Pure stretching` closing exhale | Cued on `axes` (`2.3 s`), slightly small cross | Shifted cue to `know`, enlarged box (`w=0.48, h=0.62`); draft-2 settled and balanced | `verified` |

---

## Remaining Minor Weak Spots (Honest Note)

- `S0`/`S2`/`S8`/`S9` `MatrixWarp` could visually fill an extra ~15% width if its horizontal/vertical scale separates from the `range: 3.2` diagonal bound; it is already crisp and readable at ~400 px phone width (`min_edge_p95: 82.03`), so no substitution or further block is needed.
- `S7 Factor And Solve` carries `longestStillnessSec: 9.7 s` (`energyScore: 25`), intentionally holding steady while learners read the finished algebra step.
