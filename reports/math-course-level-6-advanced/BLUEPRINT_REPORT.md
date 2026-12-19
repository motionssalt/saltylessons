# Blueprint Report — math-course-level-6-advanced

## Totals
- Planned beats: 88 (72 long, 16 teaser)
- Built beats: 88
- Verified beats: 88
- Substituted beats: 0

## Long (draft run 50534639578, `lesson-math-course-level-6-advanced-50534639578-1`)
- Planned beats: 72
- Built beats: 72
- Verified beats: 72
- Substituted beats: 0
- Duration: 510.733 s
- Provider / voice: `["fish:s3-pro-free:adrian"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.03 LUFS`, final `-14.13 LUFS`, true peak `-2.24 dBFS`, SFX peak `-24.0 dBFS`
- 400px phone blur check: `min_edge_p95=74.03`, `min_contrast=84.0`, failures: `0`
- Motion energy: longest stillness `12.23 s`

## Teaser (draft run 50516545179, `lesson-math-course-level-6-advanced-50516545179-1`)
- Planned beats: 16
- Built beats: 16
- Verified beats: 16
- Substituted beats: 0
- Duration: 102.8 s
- Provider / voice: `["fish:s3-pro-free:adrian"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.03 LUFS`, final `-14.14 LUFS`, true peak `-3.07 dBFS`, SFX peak `-24.0 dBFS`
- 400px phone blur check: `min_edge_p95=110.03`, `min_contrast=59.0`, failures: `0`
- Motion energy: longest stillness `8.9 s`

## Second-Look Cold Comparison & Fixes Applied Before Final
- Inspected the full 72-tile long contact sheet and teaser chunk review frames cold against the chunked blueprints (0 substitutions across 88 planned beats).
- Root-cause fix in `97671c2`: `engine/scene3d.jsx` previously rendered an empty axis grid when `shape: "vectors"` omitted `a.vectors`, causing `L6 long` `S14`/`S15` to fail 400px contrast at `36.0`. Adding bold default 3D vector arrows + high-contrast framing plate (plus dark-mode `cardBg` / `metricCountUp` / `nodeWiring` polish in `a674240` and background glow tightening in `827f5f1`) raised `L6 long` 400px contrast to `84.0` with `0` failures.
- Honest remaining minor visual notes (non-blocking): a few `cardFan` narrow vertical cards (`B058`) sit tight around longer strings, `radialConvergence` badge on `B023` (`SEQUENCES AND SERIES`) is snug inside its pill, and several mid-beat frames (`B005`, `B009`, `B025`, `B057`, `B065`) sit cleanly on backdrop waiting for later spoken cue words.
