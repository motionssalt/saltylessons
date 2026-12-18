# Benchmark 3 v2 Storyboard — Why Every Smooth Curve Turns Flat Up Close
- **Format:** 1920x1080 landscape (~60–68 s, ~145 words)
- **Voice:** Fish Audio (`s3-pro-free`, `adrian`)
- **Music & SFX:** `curious` subtle ambient bed (-21 dB ducked -3 dB under speech, +3 dB in pauses); foley `whoosh`, `stroke`, `pop`, `hit`
- **G5b Proof:** Combines a real rotating 3D curved surface (`hill` -> `cone`/`paraboloid` slice) AND a true multi-scale camera zoom (`graph2` re-rendering `f(x)` from `1x` to `80x` until the curve visibly flattens into its tangent) alongside `zoomFocus` camera tracking.

| Scene | Concept & Metaphor | Spoken Cue Beats | Enacted Visual & Motion | Camera & Transition | Sound |
| --- | --- | --- | --- | --- | --- |
| 1. Mountain in 3D | `mountain-ridge-slice-microscope` | "Look at a steep curved mountain ridge in three dimensions..." | `scene3d` (`hill`) enters with `settle`, orbits camera from `20°` to `105°` as `three dimensions` / `bends` play | `static` / `slideLeft` | `whoosh` |
| 2. Slicing the ridge | `mountain-ridge-slice-microscope` | "Slice straight through that curved hill with a glass plane..." | `scene3d` (`hill`/`cone` or `paraboloid`) applies tilted cross-section `cut` plane on `"Slice"`, revealing glowing terracotta contour (`Conic/Hill slice`) | `pushIn` / `wipe` | `whoosh`, `pop` |
| 3. The kissing tangent | Same continuous visual bridge | "Now watch one point on that slice curve. Draw the tangent line kissing it..." | `graph2` draws `y = 2.6 - 0.5*(x-1)^2` smoothly on `"slice curve"`, places focus point + tangent at `x = 0.2` | `followActive` / `carry` | `stroke`, `pop` |
| 4. Microscope 80x zoom | Same continuous curve under zoom | "Zoom straight into that single point—ten times, forty times, eighty times closer..." | `graph2` re-renders sharply at `10x -> 40x -> 80x`, flattening the parabola onto its tangent line while bold `slope` label lands cleanly | `zoomFocus` / `zoomThrough` | `whoosh`, `hit` |
| 5. One slope captures the bend | Wrap-up without KEEP THIS card | "Zoom back out to the full mountain, and the secret is crystal clear..." | `graph2` zooms out (`80x -> 1x`) + `f'(x) = 	ext{local slope}` lands cleanly in large display math | `pullBack` / `slideLeft` | `correct` |
