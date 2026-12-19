# Transition language — Round 6

Assign matching `transitionOut` and `transitionIn` to adjoining scene boundaries where one beat maps to one scene. For internal beats choreograph the handoff within the scene; scene clipping does not animate an object-to-object morph. Use a reason at every boundary and preserve the narration and reading windows.

## The boundary rule: transitions mark real scene changes only

Every boundary between two beats (and between two chunks) is first classified in `beat.boundary.type` on the beat it enters:

- **`continuation`**: the same elements stay on screen and the lesson simply carries on (the same diagram while the narration moves to the next sentence, an equation getting its next line, a label being added). A continuation gets **no transition at all**: `transitions.out` of the previous beat and `transitions.in` of this beat are both `none`, `boundary.carries` names what stays on screen, and the next beat continues through camera drift, an element animating or a new element being added. Never a wipe, fade, flip or cut effect. In `lesson.json` the persistent element keeps the same `carryId` in both scenes, scene3d `init` values continue from the previous final state, and both scenes have `transitionOut`/`transitionIn` set to `none`. The engine then keeps the element on screen, animates only what it newly adds, and eases the camera from the previous scene's final camera.
- **`scene_change`**: the screen content genuinely changes (new topic, new canvas, a different setting). It gets a named transition from the table below and a written `boundary.reason` saying what idea the transition carries. `cut` or `fade` also need an explicit reason of at least 20 characters. Consecutive scene changes may not share a transition and no transition is used more than twice in a lesson.

A transition tells the viewer "we are somewhere new now". Using one when nothing changed is a defect. If more than half of a lesson's boundaries are scene changes, the blueprint is wrongly marked, not richer. The gate also checks the **built** timeline: across every `continuation` the on-screen element set must be unchanged (same `carryId`s; kinetic captions are transient overlays), a boundary that replaces most elements must be `scene_change`, and a `scene_change` over an unchanged element set fails.

## Catalogue (27 named transitions plus `none`)

Each entry gives the reason to use it; every one is demonstrated in the verified catalogue showcase reel (see `docs/MOTION_LANGUAGE.md`).

| Name | Use |
| --- | --- |
| `marginSweep` | Reveal left to right from a shared boundary |
| `reverseSweep` | Reverse reading direction for a return |
| `skylight` | Uncover a top-anchored layer |
| `floorRise` | Build upward from a baseline |
| `shutterSplit` | Separate two horizontal alternatives |
| `ledgerSplit` | Split at the middle rule |
| `diamondBloom` | Expand a diamond-shaped evidence motif |
| `originIris` | Follow a centered object through the cut |
| `cornerIris` | Start at an upper-left anchor |
| `cornerDrift` | Carry an object parked bottom-right |
| `graphOrigin` | Begin where axes meet in the lower-left region |
| `focusPin` | Focus on an upper-right clue |
| `slashForward` | Carry a rising diagonal gesture |
| `slashBack` | Carry the opposing diagonal |
| `chevronCarry` | Move forward with an arrow-shaped reveal |
| `chevronReturn` | Return using the reverse arrow |
| `gutterOpen` | Unfold from a centered rectangular window |
| `offsetWindow` | Expand from an off-center crop |
| `lensStretch` | Expand a horizontal lens around the focal object |
| `horizonStretch` | Reveal across the horizon from the left |
| `slideLeft` | Directional scene transfer |
| `wipe` | Broad directional reveal |
| `zoomThrough` | Push into the next scale |
| `carry` | Transfer the carry motif |
| `matchCut` | Match shape or registration |
| `fade` | Mark a motivated temporal gap |
| `cut` | Make a deliberate clean comparison |
| `none` | Not a transition: the required value on every `continuation` boundary |
