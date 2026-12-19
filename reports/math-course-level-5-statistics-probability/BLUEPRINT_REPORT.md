# Blueprint Report — math-course-level-5-statistics-probability

## Totals
- Planned beats: 64 (48 long, 16 teaser)
- Built beats: 64
- Verified beats: 64
- Substituted beats: 0

## Long (draft run 50516332723, `lesson-math-course-level-5-statistics-probability-50516332723-1`)
- Planned beats: 48
- Built beats: 48
- Verified beats: 48
- Substituted beats: 0
- Duration: 322.467 s (speech WPM: 124.9)
- Provider / voice: `["fish:s3-pro-free:sarah"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `["curious-1"]`
- Loudness: `-14.21 LUFS`, true peak `-2.31 dBTP`, SFX peak `-24 dBFS`
- 400px phone blur check: `24` frames, `min_edge_p95=94.76`, `min_contrast=84`, failures: `0`
- Motion energy: average `36/100`, longest stillness `12.57 s`, ambient pulses `60`

## Teaser (draft run 50516334851, `lesson-math-course-level-5-statistics-probability-50516334851-1`)
- Planned beats: 16
- Built beats: 16
- Verified beats: 16
- Substituted beats: 0
- Duration: 99.4 s (speech WPM: 122.5)
- Provider / voice: `["fish:s3-pro-free:sarah"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `["curious-1"]`
- Loudness: `-14.21 LUFS`, true peak `-3.04 dBTP`, SFX peak `-24 dBFS`
- 400px phone blur check: `22` frames, `min_edge_p95=112.5`, `min_contrast=110`, failures: `0`
- Motion energy: average `32/100`, longest stillness `9.73 s`, ambient pulses `16`


## Second-Look Cold Comparison & Fixes Applied Before Final
- Inspected rendered review PNGs and beat contact sheets cold against the chunked blueprints.
- Fixed same-slot overlapping cards/equations universally via `shouldSwapSlot` cross-fade in `engine/board.jsx` (`8a91352`).
- Auto-fitted DNYX recipe titles and framed `routeTrace` with a high-contrast card in `engine/dnyx-recipes.jsx` (`8a91352`, `44b76cb`, `986cd30`).
- Replaced truncated blueprint descriptions in `props.title` with crisp short labels, replaced repeated teaser headings with distinct per-scene headings, corrected `metricCountUp` defaults (`100%`) to exact mathematical values, and raised scene-tail pauses to `>= 0.85 s` without altering spoken `beats[].text` (preserving cached TTS & alignments).
