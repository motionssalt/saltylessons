# Blueprint Report — math-course-level-1-foundations

## Totals
- Planned beats: 142 (124 long, 18 teaser)
- Built beats: 142
- Verified beats: 142
- Substituted beats: 0

## Long (draft run 50513960522, `math-course-level-1-foundations-draft4`)
- Planned beats: 124
- Built beats: 124
- Verified beats: 124
- Substituted beats: 0
- Duration: 645.067 s
- Provider / voice: `["fish:s3-pro-free:sarah"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.04 LUFS`, final `-14.33 LUFS`, SFX peak `-24.0 dBFS`
- 400px phone blur check: `min_edge_p95=96.08`, `min_contrast=60.0`, failures: `0`
- Motion energy: longest stillness `11.3 s`

## Teaser (draft run 50522763421, `lesson-math-course-level-1-foundations-50522763421-1`)
- Planned beats: 18
- Built beats: 18
- Verified beats: 18
- Substituted beats: 0
- Duration: 108.3 s
- Provider / voice: `["fish:s3-pro-free:sarah"]`
- Audio continuity: `ok=true`, music dropouts: `0`, final MP4 dropouts: `0`, bed: `['curious-1']`
- Loudness: voice `-14.02 LUFS`, final `-14.26 LUFS`, SFX peak `-21.0 dBFS`
- 400px phone blur check: `min_edge_p95=117.53`, `min_contrast=109.0`, failures: `0`
- Motion energy: longest stillness `8.03 s`

## Second-Look Cold Comparison & Fixes Applied Before Final
- Inspected the full teaser contact sheet (`18` mid-beat tiles) and long chunk review frames cold against the chunked blueprints.
- Engine contrast & slot-swap fixes (`8a91352`, `c5d9c61`, `a6c01ce`, `e398640`) raised `L1 teaser` 400px contrast from `48.0` (fail) to `109.0` (0 failures), framed `focusBrackets`, `traySlide`, `routeTrace`, `nodeWiring`, `luminousTag`, and `fringedHook` cleanly, and eliminated double-exposed same-slot stacking.
- Fixed `T010` `fractionbar` mount cue (`986cd30`) so the slicing bar appears cleanly on `"slice"`.
- Honest remaining visual note: a few opening/transition mid-beat frames (`T001`, `T002`, `T008`, `T013`, `T015`, `T017`) briefly show the dynamic background/glow while waiting for the sentence's spoken cue word; all active cards, equations, and diagrams land sharp and well inside safe margins.
