# Motion language — Round 6

The first six entrances and exits are available for steady working elements; stronger deformation is for illustrative props. A move name does not replace a plan for player focus and what the idea is doing. Pair movement with staging, anticipation, distinct follow-through and word-timed foley. Keep background layers quieter than the point of explanation.

Action fields: `entrance`, `exit`, and optional `accent`. Values below describe displacement in pixels, rotation in degrees, independent scale deltas and vertical bow. `fps` scales timing. These entries are implemented; individual rendered preview clips have not been verified.

## Entrances

| Name | Feel | When | Δx, Δy, rotation, Δscale X/Y, bow; seconds |
| --- | --- | --- | --- |
| `inkRise` | editorial | Introduce or retire a readable working object without rotating it. | 0, 22, 0, 0, 0, 0; 0.36 |
| `paperSlip` | glide | Introduce or retire a readable working object without rotating it. | -75, 0, 0, 0, 0, 0; 0.42 |
| `counterSlide` | editorial | Introduce or retire a readable working object without rotating it. | 70, 0, 0, 0, 0, 0; 0.38 |
| `softFocus` | glide | Introduce or retire a readable working object without rotating it. | 0, 0, 0, -0.06, -0.06, 0; 0.52 |
| `baselineLock` | snap | Introduce or retire a readable working object without rotating it. | 0, -14, 0, 0, 0, 7; 0.42 |
| `railApproach` | glide | Introduce or retire a readable working object without rotating it. | -42, 12, 0, 0, 0, 13; 0.45 |
| `arcingLift` | glide | Give a depth or arc gesture to an illustrative prop, not a working equation. | -100, 48, 8, -0.08, -0.08, -60; 0.65 |
| `hingeUnfold` | glide | Give a material gesture to an illustrative prop, not a working equation. | 0, 20, -14, -0.04, -0.75, 5; 0.7 |
| `rubberPull` | snap | Give a material gesture to an illustrative prop, not a working equation. | -58, 0, 0, -0.36, 0.19, 0; 0.44 |
| `stampSnap` | snap | Give a material gesture to an illustrative prop, not a working equation. | 0, -36, -9, 0.15, 0.15, 0; 0.27 |
| `foldedDrop` | glide | Give a material gesture to an illustrative prop, not a working equation. | 20, -100, 20, -0.24, -0.26, 35; 0.55 |
| `orbitDock` | glide | Give a depth or arc gesture to an illustrative prop, not a working equation. | -118, 5, 11, -0.14, -0.14, -75; 0.7 |
| `perspectiveRush` | snap | Give a depth or arc gesture to an illustrative prop, not a working equation. | 15, 0, -1, -0.68, -0.68, 12; 0.58 |
| `buoyantLift` | snap | Give a material gesture to an illustrative prop, not a working equation. | 0, 92, -7, -0.1, 0.21, -34; 0.5 |
| `letterpress` | editorial | Give a material gesture to an illustrative prop, not a working equation. | 0, -27, 4, 0.23, -0.14, 12; 0.46 |
| `ribbonSweep` | glide | Give a material gesture to an illustrative prop, not a working equation. | -125, -24, 6, 0.25, -0.29, 55; 0.62 |
| `springPin` | snap | Give a material gesture to an illustrative prop, not a working equation. | 27, 35, 12, -0.28, -0.28, -24; 0.43 |
| `softLanding` | glide | Give a material gesture to an illustrative prop, not a working equation. | 0, -56, 0, 0.1, -0.19, 22; 0.6 |

## Exits

| Name | Feel | When | Δx, Δy, rotation, Δscale X/Y, bow; seconds |
| --- | --- | --- | --- |
| `inkLift` | editorial | Introduce or retire a readable working object without rotating it. | 0, -17, 0, 0, 0, 0; 0.34 |
| `paperReturn` | glide | Introduce or retire a readable working object without rotating it. | -60, 0, 0, 0, 0, 0; 0.36 |
| `reverseRail` | editorial | Introduce or retire a readable working object without rotating it. | 65, 0, 0, 0, 0, 0; 0.4 |
| `softenAway` | glide | Introduce or retire a readable working object without rotating it. | 0, 0, 0, -0.05, -0.05, 0; 0.38 |
| `baselineLower` | snap | Introduce or retire a readable working object without rotating it. | 0, 14, 0, 0, 0, 5; 0.31 |
| `railDepart` | glide | Introduce or retire a readable working object without rotating it. | 45, -12, 0, 0, 0, -11; 0.45 |
| `arcAway` | editorial | Give a depth or arc gesture to an illustrative prop, not a working equation. | 95, -36, -7, -0.12, -0.12, -45; 0.46 |
| `hingeShut` | glide | Give a material gesture to an illustrative prop, not a working equation. | -10, 18, 16, -0.04, -0.79, 0; 0.5 |
| `rubberRelease` | snap | Give a material gesture to an illustrative prop, not a working equation. | 70, 0, 0, 0.29, -0.42, -9; 0.36 |
| `stampRecoil` | snap | Give a material gesture to an illustrative prop, not a working equation. | 0, -38, 4, 0.12, 0.12, 0; 0.25 |
| `foldedFall` | editorial | Give a material gesture to an illustrative prop, not a working equation. | -23, 94, -19, -0.19, -0.19, -26; 0.42 |
| `orbitRelease` | glide | Give a depth or arc gesture to an illustrative prop, not a working equation. | 112, 20, 12, -0.19, -0.19, 70; 0.58 |
| `perspectiveRetreat` | glide | Give a depth or arc gesture to an illustrative prop, not a working equation. | 22, -5, 0, -0.71, -0.71, 20; 0.53 |
| `buoyantDrift` | editorial | Give a material gesture to an illustrative prop, not a working equation. | 0, -90, -10, -0.08, 0.14, 25; 0.52 |
| `pressAway` | snap | Give a material gesture to an illustrative prop, not a working equation. | 16, 20, -4, 0.24, -0.29, -13; 0.39 |
| `ribbonPeel` | glide | Give a material gesture to an illustrative prop, not a working equation. | 100, -28, -8, 0.26, -0.39, -56; 0.6 |
| `pinRelease` | snap | Give a material gesture to an illustrative prop, not a working equation. | -24, 32, -11, -0.39, -0.39, 14; 0.35 |
| `settleUnder` | glide | Give a material gesture to an illustrative prop, not a working equation. | 0, 60, 0, 0.09, -0.22, 24; 0.55 |

## Accents

| Name | Feel | When | Δx, Δy, rotation, Δscale X/Y, bow; seconds |
| --- | --- | --- | --- |
| `breath` | glide | Mark a narration cue on a non-working subject or supporting prop. | 0, 0, 0, 0.035, 0.035, 0; 0.72 |
| `lean` | glide | Mark a narration cue on a non-working subject or supporting prop. | 9, 0, -4, 0, 0, 3; 0.52 |
| `nudge` | snap | Mark a narration cue on a non-working subject or supporting prop. | 15, 0, 0, 0, 0, 0; 0.36 |
| `tickShake` | snap | Mark a narration cue on a non-working subject or supporting prop. | 6, 0, 0, 0, 0, 0; 0.24 |
| `squashTap` | snap | Mark a narration cue on a non-working subject or supporting prop. | 0, 4, 0, 0.14, -0.13, 0; 0.31 |
| `arcEcho` | glide | Mark a narration cue on a non-working subject or supporting prop. | 14, -12, 3, 0, 0, 9; 0.48 |

## Camera and depth

Use the existing camera staging, parallax, physical 3D and keyed focus for spatial explanations. Reserve whip movement for a genuine change of attention. Keep equations steady while the voice works through them. Rack focus and dolly zoom should not be claimed when the effect is only an opacity or scale change.
