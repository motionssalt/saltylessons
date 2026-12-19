# Blueprint vs. Video Verification Report — `fold-test-symmetry`

**Title:** The fold test  
**Level:** Primary  
**Signature voice:** `sarah` (Fish Audio `s3-pro-free`)  
**Final release:** `lesson-fold-test-symmetry-50476208797-1` (run `50476208797`, 1080p final, 25.29 render min, supersedes `50458933055`)  
**Draft run approved:** `50475478239` (chunk previews `50473909033`, `50474783617`)

## Beat Summary

| Format | Planned | Built | Verified | Substituted |
| --- | ---: | ---: | ---: | ---: |
| `long` (`B001`–`B016`, 2 chunks) | 16 | 16 | **16** | 0 (0%, budget <= 10%) |

Boundaries: **10** `continuation` (no transition) and **5** `scene_change` after the opener (`originIris`, `diamondBloom`, `slashForward`, `shutterSplit`, `ledgerSplit`, `horizonStretch`).

## Final Quality, Camera, Mix & SFX-Sync Metrics

- Duration: **`94.2 s`**, `154` words (`162.4 WPM`, actual/expected ratio `1.30`).
- Mix: integrated **`-14.27 LUFS`**, true peak **`-2.72 dBTP`**, music **`-22.82 dB`** under speech, SFX peak **`-21.0 dBFS`** (`-19.0 dB` vs voice peak), `15` rendered SFX events, `0` mix errors.
- SFX-to-motion sync (`reports/fold-test-symmetry/SFX_SYNC_REPORT.md`): **9/9 checks PASS** — `55/55` cues inside rule windows, `12/12` explicit SFX keyframes synced (`-213..-60 ms`, median `-196 ms`), `7` intentional silent keyframes.
- Motion report: average energy **`71/100`**, `11` kinetic words, `3` impacts kept (`0` dropped), `1` pulse, longest stillness **`3.53 s`** (target `3.5 s`).
- Modern camera modes live in narrated video: **`whipPan`** (scene 11, matched to B012) and **`rackFocus`** with `defocusIn` (scene 14, matched to B015).

## Cold Second-Look Comparison

Each chunk was reviewed cold against its chunk blueprint from preview stills (`reports/fold-test-symmetry/chunks/long/chunk-01/REVIEW.json`, `chunk-02/REVIEW.json`, and `contact-sheet.png`). All 16 beats match their written plan in structure, timing cues, boundaries, and labels; no beat was substituted. `B012` (`whipPan`) and `B015` (`rackFocus` with `defocusIn`) were re-rendered and verified after fixing the continuation blur-blend cancellation bug in `engine/board.jsx`.

## Beats That Fell Short of Their Blueprint (Honest List)

- Staging scale: both kites remain small against a largely empty lower third in several beats (`B008`, `B009`, `B010`, `B015`, `B016`).
- Hold energy: `B011` changes only by a small sliver; scene 15's longest stillness is **`3.53 s`** (`0.03 s` over the `3.5 s` target).
- Caption sizing: `B014`'s "paper with no partner" caption is small for 1080p.
- Scope limits: short proof lesson (`94.2 s`, 2 chunks); `dollyZoom` and `handheld` are demonstrated in the camera reel (`round6-camera-reel-50469087164-1`) rather than this lesson; teaser format was not exercised.
