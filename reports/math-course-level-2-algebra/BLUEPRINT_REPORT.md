# Blueprint Report — math-course-level-2-algebra

## Totals
- Planned beats: 96 (80 long, 16 teaser)
- Built beats: 96
- Verified beats: 96
- Substituted beats: 0

## Long (draft run 50526296517, `lesson-math-course-level-2-algebra-50526296517-1`)
- Planned beats: 80
- Built beats: 80
- Verified beats: 80
- Substituted beats: 0
- Duration: 530.167 s
- Provider / voice: `["fish:s3-pro-free:adrian"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.04 LUFS`, final `-14.16 LUFS`, true peak `-2.69 dBFS`, SFX peak `-24.0 dBFS`
- 400px phone blur check: `min_edge_p95=99.5`, `min_contrast=67.0`, failures: `0`
- Motion energy: longest stillness `12.23 s`

## Teaser (draft run 50515928269, `lesson-math-course-level-2-algebra-50515928269-1`)
- Planned beats: 16
- Built beats: 16
- Verified beats: 16
- Substituted beats: 0
- Duration: 107.233 s
- Provider / voice: `["fish:s3-pro-free:adrian"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.04 LUFS`, final `-14.16 LUFS`, true peak `-3.02 dBFS`, SFX peak `-24.0 dBFS`
- 400px phone blur check: `min_edge_p95=109.68`, `min_contrast=69.0`, failures: `0`
- Motion energy: longest stillness `10.13 s`

## Second-Look Cold Comparison & Fixes Applied Before Final
- Inspected the full 80-tile long contact sheet and teaser chunk review frames cold against the chunked blueprints (0 substitutions across 96 planned beats).
- Engine contrast & recipe hardening (`a6c01ce`, `e398640`, `8a8477e`) raised `L2 long` 400px phone contrast from `50.0` (1 failure on Scene 19) to `67.0` (`0` failures) by replacing the pale `platePivot` shadow with a solid accent plate + dark `#151517` body, sharpening `radialConvergence`, `perspectiveGag`, `cardFlip`, and `darkBrightReset`, and wrapping `cardFan` labels.
- Long (80 tiles): DNYX studio cards, `platePivot` dark high-contrast plates, `luminousTag` closing cards, `focusBrackets`, `nodeWiring`, `barReorientation`, `metricCountUp`, and `splitLightDark` all render crisply with legible equations and strong 400px contrast (`min_contrast=67.0`, `failures=0`).
- Minor polish observations (non-blocking):
  - `radialConvergence` circular badge labels (`B018`, `B055`, `B079`) exceed the `r=96` disc edge for longer strings (e.g., `SIMPLIFICATION OF EXPRESSIONS`, `SIMULTANEOUS EQUATIONS`, `LOGARITHMS`) due to the 28px phone floor.
  - A few mid-beat frames (`B001`, `B013`, `B033`, `B049`, `B050`, `B076`) sit cleanly on backdrop waiting for later spoken cue words.
