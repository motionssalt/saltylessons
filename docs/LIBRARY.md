# SaltyLessons Round 4 Motion, Visual & Audio Library

> For new v2 lessons, follow the Round 6 chunk workflow in [`ROUND_6_CHUNKS.md`](ROUND_6_CHUNKS.md); the existing expressive blueprint and teaching safeguards still apply.

Start with **`docs/START_HERE.md`** before creating any lesson. Make **one big visual idea per screen** with purposeful kinetic energy on key terms, reveals, and transitions—while keeping working equations steady and readable. JSON is validated by `lessons/lesson.schema.json`, `node scripts/validate.mjs`, `node scripts/visual-review.mjs <slug>`, `node scripts/docs-gate.mjs <slug>`, and `scripts/final-gate.mjs`.

**Reference reels:**
- `lessons/benchmark-3-v2/lesson.json` — 3D mountain hill orbit + tilted slice + 80× `graph2` zoom + Fish Audio (`adrian`)
- `lessons/motion-immersion-demo/lesson.json` — 3 motion personalities, 75× zoom-through-scales, 3D cone slice, 3D paraboloid + vehicle + clock
- `lessons/your-youre-v2/lesson.json` — contraction tiles, balance-scale swap test, syntax tree, `sarah` voice
- `lessons/negative-times-negative-v2/lesson.json` — 11+ min full-length lesson (`long`) + 1080×1920 standalone `teaser`

---

## Light Theme & Phone-First Floors (`engine/theme.mjs`)

- **Default theme:** `"theme": "light"` (cream paper `#FAF7F2`, dot grid `#E2DFD7`, charcoal ink `#1A1A1A`, terracotta `#E75E2E`, cobalt `#2E50E9`, rose `#C62845` for mistakes). Never use the legacy dark board on new lessons.
- **No `KEEP THIS` / `recap` card:** The `recap` action kind and all small caption/tip/note boxes are **deleted** and rejected by schema + legibility checks.
- **Phone legibility floors (at 1080p, automatically checked):**
  - Body text: `>= 26 px`
  - Labels & generator text (`data-role="label"`): `>= 36 px`
  - Kinetic typography (`kind: "kinetic"`): `>= 42 px`
  - Equations / display formulas: `>= 64 px`
  - Graph / diagram strokes: `>= 3 px`
  - Safe margins: `8%` sides (`128 px` landscape, `88 px` vertical); bottom `18%` clear for player controls.
  - Automated ~400 px blur check (`scripts/blur-check.py`) runs on every rendered video.

---

## Top-Level, Scene & Beat Fields

- **Top-level:**
  - `title`
  - `voice`: **strictly `"adrian"` (male) or `"sarah"` (female)** — see `voices/VOICES.json` and `docs/VOICES.md`. No other voices or raw 32-hex IDs allowed.
  - `voice_choice_reason`: **required** (`>= 20` chars explaining why `adrian` or `sarah` fits this lesson's subject, level, and mood). Long and teaser share the same voice.
  - `ttsModel: "s3-pro-free"` (**never** paid `s3-pro` or `drama-3`).
  - `syncVersion: 3`, `blueprintVersion: 1`, `theme: "light"`
  - `music: { enabled, mood, variant? }` (`mood`: `calm` | `curious` | `tense` | `resolve`)
  - `sfx: "foley" | "none"`
  - `formats: { long, teaser? }`
- **Scene:**
  - `beatIds?`: array of blueprint beat IDs (`["B001", "B002"]`) enacted in this scene (verified by `scripts/blueprint-gate.mjs`).
  - `heading` (max 42 chars, shown in top-left chapter tag `N° 01 · HEADING`)
  - `concept` (scenes sharing an id are summed for the 30 s minimum)
  - `step` (`true` for worked steps, min 10 s)
  - `seconds` (extended automatically to fit measured Fish Audio + last keyframe)
  - `beats`, `actions`
  - `transitionIn` / `transitionOut`: any name in `docs/TRANSITIONS.md`, or **`none`** on a continuation boundary (the scene keeps its carried elements on screen, `carryId` marks them, no transition effect, camera eases from the previous scene). Transitions mark real scene changes only.
  - `transition`: `slideLeft` | `wipe` | `zoomThrough` | `carry` | **`matchCut`** (momentum-matched zoom/carry handoff)
  - `camera`: `static` | `followActive` | `pushIn` | `pan` | `pullBack` | `zoomFocus`, or `{ mode, zoom?, fromZoom?, toZoom?, fromX?, toX?, focusX?, focusY?, fromSec?, toSec? }`
  - `focusMode` (`active` | `all`), `layout` (`stack` | `split`)
  - `metaphor: { id, why_this_visual, reuse_reason? }` (checked against prior 5 lessons in `lessons/HISTORY.json`)
  - `mood?`, `musicMute?`, `sfx?`, `bigHeading?`
  - *Tip:* When pairing `graph2` zoom keys with a right-column equation, keep `zoomFocus.toZoom <= 1.05` (`focusX ~ 0.44`) so the right column stays inside the frame while `graph2` zooms smoothly to `50×–80×`.
- **Beat:** `text` (must match `SCRIPT.md` verbatim for `long` / `SCRIPT.teaser.md` for `teaser`), `actions` (indices), `delivery` (`hook` | `obstacle` | `story` | `explain` | `hard_step` | `pre_reveal` | `reveal` | `practice` | `recap`), `prePause` (silence before speaking, e.g. `0.25–0.45 s`), `pause` (after speaking; scene cuts require `>= 400 ms` silence), optional `fishTags` (e.g. `["[curious]"]`), optional `style`.

---

## Word-Bound Sync & Keyframes (`syncVersion: 3`)

Hand-typed `start` seconds are rejected. Bind every action and keyframe to a word in its beat; `scripts/voice.py` runs `faster-whisper` forced alignment and writes exact resolved timestamps (`start`, `parkAt`, and `keyTimes`):

- **`cue: { word, nth?, rule? }`**
  - `noun` — starts **200 ms before** the word
  - `count` — starts **50 ms before** the word (`[-100, +100] ms` window)
  - `punch` — starts **150 ms after** the word
- **`park: { word, nth? }`** — shrinks a solved step (`1 -> 0.28`) toward the top-left and dims to `30%` when spoken.
- **`init` & `keys: [{ cue: { word, nth?, rule?, beat? }, set: { ... }, dur?, ease?, delay?, sfx? }]`** — choreographs generator and `scene3d` state word by word. `ease`: `editorial` (default, zero bounce), `morph`, `linear`, `spring` (~9% expressive overshoot), `tactile` (<=3% overshoot).
- **`enacts` (required on every action):** 1 concrete sentence describing what actually changes/moves on screen to match the spoken beat.

---

## Kinetic Energy & Motion System (`engine/presets.mjs`, `engine/kinetic.jsx`, `engine/board.jsx`)

- **3-layer parallax canvas:** Far faint contour arcs (`0.14×` drift), mid dot grid (`0.38×` drift via `patternTransform`), foreground active stage (`1.0×`).
- **Secondary motion (`secondaryLag`, `secFloat`):** Active non-working elements (`kinetic`, `story`, `swap`) carry gentle follow-through float while working equations stay locked and steady (`steady: true`).
- **Momentum carry-over (`CarryBridge`):** Shared `carryId` across adjacent scenes launches an arched (`-28 px` lift), scaled (`1.055×`) bridge with subtle echo trail.
- **Kinetic Typography (`kind: "kinetic"`):** Word-aligned (`resolveKineticWordTimes()`) kinetic headlines, definitions, and punchlines with `>= 42 px` font floor and emphasis sweep bars.
  - `text`: max `90` chars (short punchy phrase)
  - `kineticStyle`: `beatPop` | `maskSlide` | `slam` | `reveal` | `wave`
  - `emphasis`: array of spoken keywords to highlight in terracotta / `accentColor` with animated underline sweep
  - `align`: `center` | `left` | `right`
  - `accentColor`: optional semantic token (`gold` | `teal` | `rose` | `ink`)
- **Motion energy report (`scripts/motion-plan.mjs`):** Writes `out/<slug>-<format>-motion-report.json` with per-scene `energyScore` (`0–100`), `events`, `eventsPer10s`, `avgGapSec`, `minGapSec`, `maxGapSec`, `longestStillnessSec`, `kineticWords`, `emphasisWords`, `hasCarryIn`, `hasCarryOut`, `hasParallax`, `cameraMode`, and `transition`.
- **Expressive impact shake:** `impact: "reveal" | "mistake"` (`4–8 px` / `200–300 ms`), rate-limited to **at most once per 20 s**.
- **Other action fields:** `pos: { x, y, w, h }`, `beatId` (blueprint beat ID like `"B001"` for coverage checks), `exit` (`shrinkPop` | `slideLeft` | `dropOut` | `none`), `keepBright`, `carryId`, `noShake`, `delay`, `sfx`.

---

## Action Catalogue

| Kind | Parameters and use |
| --- | --- |
| **`kinetic`** | `text` (max 90 chars), `kineticStyle` (`beatPop`\|`maskSlide`\|`slam`\|`reveal`\|`wave`), `emphasis: [...]`, `align?`, `accentColor?`. Word-synced kinetic typography (`>= 42 px`) for key terms, hooks, definitions, and punchlines. |
| `write` | `text` (max 54 chars): Hershey stroke lettering, vertically centered in its box. |
| `math`, `equation` | `tex`: MathJax SVG rendered glyph-by-glyph (`>= 64 px` at 1080p). Use `steady: true` for worked steps. `equation` supports `carry` + `sourceRow`. |
| `visual` | `gen` (one of the 14 generators below) + `props` + `init` + `keys`. |
| `scene3d` | `shape` (required): `cube`, `sphere`, `cylinder`, `cone`, `torus`, `prism`, `paraboloid`, `saddle`, `hill`, `sinewave`, `plane`, `vectors`. Three.js (`swangle` on CI) with `props` and `init`/`keys` (`orbitDeg`, `elevDeg`, `spinDeg`, `camDist`, `cut`, `xProbe`, `yProbe`, `reveal`). |
| `cancel`, `cross` | Animated slash or X (`color: "rose"` for mistakes). |
| `circle`, `underline`, `highlight` | Animated emphasis marks (do not count as overlap blockers). |
| `arrow`, `pointer` | Direction & attention cues (default foley: soft `paper` slide). |
| `numberLine` | `from`/`to` or `jumps: [{ from, to, label }]` in `−6..+6` with tracer and origin marker. |
| `graph` | Simple `[x,y]` polyline in `−2.7..2.7`. Prefer `visual` `gen: "graph2"` for equations & zoom. |
| `geometry` | Right triangle with base & height labels. |
| `diagram`, `swap` | `words` (2–3 labels); `swap` arcs the first two labels past each other. |
| `story` | Legacy vector props (`car`, `person`, `coin`, `money`, `clock`, `scales`, `numberLine`, `box`). Prefer keyframeable `visual` generators. |
| `countdown` | `seconds`: radial timer ring with tick pop; music automatically mutes during silent timers. |

### Parameterized `visual` Generators (`engine/visuals.jsx`)

| `gen` | Purpose | Key `props` / animated `init` & `keys` state |
| --- | --- | --- |
| `graph2` | Smooth curve drawing & **re-sampling at any zoom scale** (`1×` to `100×+`) | `props`: `fn`, `xr`, `yr`, `focus: [x,y]`, `curveColor`. `state`: `draw`, `x`, `tangent`, `zoom`, `slopeLabel`. |
| `chips` | Counters that count up, highlight, cancel in pairs, or regroup | `props`: `pos`, `neg`, `style`, `label`. `state`: `show`, `cancel`, `hl`. |
| `meter` | Gauge / thermometer / battery bar filling to target | `props`: `min`, `max`, `unit`, `marks`, `label`. `state`: `value`. |
| `tiles` | Letter/word/fraction blocks that assemble, swap, or morph | `props`: `tiles`, `swap: [idx...]`. `state`: `gap`, `show`, `swap`, `hl`, `alt`, `mark` (`ok`\|`bad`). |
| `tree` | Sentence syntax tree or factor tree in open editorial nodes | `props`: `root`, `nodes`, `edges`. `state`: `show`, `hl`. |
| `timeline` | Self-drawing axis with timed event callouts (`>= 36 px`) | `props`: `events: [{ t, label, sub? }]`. `state`: `show`, `progress`. |
| `shape` | Polygon with `>= 36 px` vertex labels & `>= 3 px` ticks | `props`: `sides`/`pts`, `labels`. `state`: `draw`, `rot`, `scale`, `hl`. |
| `fractionbar` | One whole sliced into equal parts and shaded | `props`: `cuts`, `label`. `state`: `cuts`, `shaded`, `draw`. |
| `ladder` | Pattern rows climbing/descending step by step | `props`: `rows` (arithmetic row objects or strings for numbered checklists), `label`. `state`: `show`, `hl`. |
| `turn` | Number line with half-turn rotation arrow | `props`: `min`, `max`, `val`, `label`. `state`: `angle`, `val`, `show`. |
| `balance` | Balance scale with tilting beam & hanging labeled pans | `props`: `leftLabel`, `rightLabel`, `label`. `state`: `tilt`, `leftLabel`, `rightLabel`. |
| `clock` | Clock hands sweeping forward or backward | `props`: `label`. `state`: `minutes`, `label`. |
| `vehicle` | Car driving forward/backward on a numbered velocity track | `props`: `dir`, `label`. `state`: `x`, `dir`, `label`. |
| `person` | Articulated figure on stage (auto-scales in tall boxes) | `props`: `pose`, `label`. `state`: `x`, `dir`, `pose`, `thought`. |
| `matrixwarp` | Live 2D matrix grid shear/stretch with ghost rays, rose swing arcs, invariant eigenvector rails, and ruler ticks | `props`: `matrix`, `vectors`, `showGrid`, `range`, `label`. `state`: `bloom`, `warp`, `ghosts`, `arcs`, `focusEigen`, `railsOnly`, `ruler`, `label`. |
| `comparisonbridge` | Two editorial medallions linked by an animated LIKE/AS suspension arch bridge that morphs into a fused metaphor spotlight cone | `props`: `left`, `right`, `bridgeWord`, `label`. `state`: `show`, `bridge`, `fuse`, `scan`, `left`, `right`, `bridgeWord`, `label`. |
| `layoutmorph` | Labelled rectangles that fly (with a slight arc) between two layouts: tile heap -> area rectangle, L-shape -> rectangle, strips -> square; optional dimension rulers | `props`: `pieces: [{ a:{x,y,w,h}, b:{x,y,w,h}, label, color }]`, `dims: [{ from:[x,y], to:[x,y], side, text, color }]`, `label`. `state`: `m` (0 layout a -> 1 layout b), `show` (pieces visible), `hl` (glowing piece), `dims`, `label`. Layout units are abstract; the generator scales both layouts to fit. |
| `layoutmorph` rigid cuts | Set `quarterTurn: 1` or `-1` on a piece whose destination width and height exchange, to turn it 90° without stretching its face. |
| `bags` | Canvas bags that pop in, tip over and spill equal groups of oranges (multiplication as repeated groups), then tag each group with its size | `props`: `groups` (1-6), `per` (1-8), `tag`, `label`. `state`: `show` (bags visible), `spill` (0 closed -> 1 all oranges out, staggered per bag), `tag` (group-size numerals), `hl` (glowing bag). |
| `layoutmorph` cut & minus | Optional `remove: true` on a corner piece lifts and fades it out as `s.cut` moves `0→1` (difference of squares cutout). Optional `fadeOnMinus: true` (plus `minusDx`/`minusDy`, `negLabel`, and `dimsMinus`) peels away positive strips and flips dimensions as `s.minus` moves `0→1`. |
| `rewind` | Matte vinyl record spinning backward behind arcing reversing equation tiles (`3 × 4 = 12 → 12 = 4 × 3`) with a counter-clockwise rewind arrow. | `props`: `tiles`, `swap`, `label`. `state`: `show`, `swap`, `spin`, `mark`. |
| `liketerms` | `3x + 5` anatomy tiles with role labels (`coefficient`/`variable`/`constant`), apple-shaped like terms merging (`2x + 3x → 5x`), and apple vs pear unlike terms repelling with a rose cross. | `state`: `hl`, `roles`, `merge`, `repel`. |
| `giftwrap` | Silk ribbon wrapping and untying around `2x` and `6` area parcels (`variant: "area"`) or a vertical gift box with popping lid and peeking terms (`variant: "box"`). | `props`: `variant`, `terms`. `state`: `wrap` (`0` open → `1` tied). |
| `tilesplit` | `2x² | 7x | 3` tile strip with `a·c = 6` badge, animated scissor blades snipping `7x` into `6x + x`, under-brackets for grouping, and glowing identical `(x + 3)` pills. | `state`: `snip`, `group`, `factor`. |
| `foilarcs` | `(x + 2)(x + 3)` with four curved pairwise multiplication arcs drawn staggered, resulting terms popping in, and `3x` + `2x` fusing into `5x`. | `state`: `arcs` (`0..4`), `terms` (`0..4`), `merge` (`0..1`). |
| `reversereplay` | Closing callback strip connecting miniature course cards (`(x+2)(x+3)`, `2(x+3)`, `3 × 4 = 12`) along a right-to-left rewind arc. | `state`: `replay` (`0..1`). |

*Note:* `scene3d` `shape: "vectors"` also supports per-vector `to2` + animated `matrixT` (`0..1`) to interpolate 3D arrows under a linear transformation while drawing faint ghost rays and `eigen: true` collinear rails.

---

## Voice, Foley & Ambient Music (`scripts/voice.py`, `scripts/mixer.py`)

- **Signature voices (`voices/VOICES.json`):** `adrian` (male, speed `0.90`, `130 WPM`) and `sarah` (female, speed `0.86`, `133 WPM`). `POST https://api.fish.audio/v1/tts` with `model: s3-pro-free` (`FISH_AUDIO_API_KEY` secret). Gemini TTS fallback only; no robotic TTS fallback. Hash-cached in `.cache/voice/`.
- **Tactile foley (`public/sfx/`):** `write`, `stroke`, `pencil`, `pop`, `paper`, `tick`, `thud`, `chime`, `hit`, `correct`, `wrong`, or `none`. Limited to `-20.5 dBFS` peak (gate fails above `-20.0 dBFS`).
- **Ambient music beds (`public/music/`):** `{calm,curious,tense,resolve}-{0,1}.mp3`. Measured `-27` to `-20 dB` vs voice, ducks `-3 dB` under speech, swells `+3 dB` in pauses, mutes during countdowns.
- **Loudness fail gate:** Voice `-14 ± 1 LUFS`; final programme `-15.5` to `-12.5 LUFS`; true peak `<= -1.0 dBTP`.

---

## Mandatory Pre-Render & Release Workflow

1. **Read docs & record `docs_read`:** Read every doc listed in `docs/START_HERE.md` (including `docs/BLUEPRINT_GUIDE.md`) and record its one-line takeaway + current SHA-256 hash in `lessons/<slug>/STATE.json` under `docs_read`. (`node scripts/docs-gate.mjs <slug>` verifies!)
2. **Verbatim script (`SCRIPT.md` / `SCRIPT.teaser.md`):** Include `## Concept:` and `### Step:` markers. If the input was a breakdown, save the written full script to `lessons/<slug>/script.md` and `SCRIPT.md`.
3. **Expressive Blueprint FIRST (`BLUEPRINT.md` + `blueprint.json`):** Imagine the best possible animation with zero regard for difficulty (`docs/BLUEPRINT_GUIDE.md`). Run `node scripts/blueprint-gate.mjs <slug> <format> --stage=plan`, then **commit and push the blueprint before creating `lesson.json`**. Teasers get their own `BLUEPRINT.teaser.md` + `blueprint.teaser.json`.
4. **Build without silent downgrades & validate locally:** Tag `beatIds` / `beatId`, update beat statuses, log any rare impossible substitution in `deviations.json`, and run:
   ```bash
   npm test
   node scripts/validate.mjs
   node scripts/visual-review.mjs <slug>
   node scripts/docs-gate.mjs <slug>
   node scripts/blueprint-gate.mjs <slug> <format> --stage=build
   python3 tests/validate_research.py
   ```
5. **Render `draft` & cold second-look review:** Inspect beat frame grabs (`scripts/beat-frames.sh`), contact sheets (`reference/motion-skills/skills/explainer-video/scripts/contact-sheet.sh`), `motion-report.json`, `sync-report.json`, and `mix-report.json` against `BLUEPRINT.md` cold. Fix weaker beats.
6. **Write `reports/<slug>/BLUEPRINT_REPORT.md`, approve & release `final`:** Record `approvals.<format>` + current `docs_read` hashes in `STATE.json`, append to `lessons/HISTORY.json`, pass `--stage=final`, and trigger `final` (1080p) under a unique release tag.

### Rigid paper hinge (`scene3d` → `paperFold`)

Animate `foldDeg` from 0° (open) to 180° (closed) via a word-bound key. `orbitDeg` controls the oblique camera, `crease` reveals the two strokes, and `props.mark` selects a cue (`tips`, `edge`, `corner`, `distance`, `outline`) via the `mark` key. `props.notched` exposes the missing patch at closure. Use `entrance: "none"` for established stages whose action happens inside the prop; the stage still needs an opening word cue.

### Fixed reading rail (`visual` → `syntaxrail`)

`props.phase` selects the first eight garden-path beats. Drive `init.progress` from 0 to 1 with a word-bound key; `props.enter` defines the moving annotation’s trajectory while the five printed tile positions remain fixed. The last phase pivots the bracket at the same boundary pin.

## Camera modes added in round 6 (pass 3)

`whipPan`, `dollyZoom`, `rackFocus`, `handheld`, `punchIn` join `static`, `followActive`, `pushIn`, `pan`, `pullBack`, `zoomFocus` in `computeCamera()`. Extra output channels: `roll`, `blur`, `bgZoom`, `bgBlur`. Parameters and when-to-use are in `docs/MOTION_LANGUAGE.md` under "Camera and depth". Unit tests: `tests/motion.test.mjs` ("Round 6 camera language").

## Round 7 Library Additions — Dynamic Backgrounds, Focus Moments & 42 DNYX Recipes
### Dynamic Backgrounds (`engine/backgrounds.jsx`, `scene.background`)
`paleDrift`, `reactiveDots`, `reactiveGrid`, `parallaxPlanes`, `lightLeaks`, `grainField`, `geometricField`, `depthFog`, `colorFlood`, `scanStrip`, `darkStage`, `splitContrast`, `env3d`.
Accepts string shorthand (`"darkStage"`) or object (`{ type, accent, accent2, color, grain, grainOpacity, split, opacity, hideArcs }`).

### Focus Moments (`engine/backgrounds.jsx`, `scene.focusMoment` / `scene.focusMoments`)
`darkGlow` *(signature: dims background to `#111114`, glows hero)*, `spotlightCone`, `vignetteClose`, `blurDesat`, `colorWash`, `lightSweep`, `pulseRing`, `depthPush`, `dimHold`.
Shape: `{ type, start, inDur?, hold?, outDur?, glowColor?, intensity?, target?: { x, y, w, h } | "active" }`.

### DNYX-Style Recipes (`engine/dnyx-recipes.jsx`, `kind: "recipe"`)
All 42 recipes from `research/dnyx/DNYX_STYLE_REPORT.md` implemented as pure-frame SVG components:
`iconToPill`, `toolbarExtension`, `cursorConfirm`, `promptTyping`, `submitToLoader`, `cardFan`, `lateralCards`, `gridExpansion`, `spotlightPush`, `focusBrackets`, `contactMontage`, `darkBrightReset`, `splitLightDark`, `traySlide`, `textHighlight`, `contextMenuPop`, `typedMenuResult`, `taskHighlight`, `mapArrival`, `routeTrace`, `nodeWiring`, `metricCountUp`, `barReorientation`, `donutWipe`, `chatCascade`, `collabCursors`, `drawerSlide`, `apertureCallouts`, `notificationMosaic`, `hoverIsolate`, `reactionBurst`, `ringToIcon`, `radialConvergence`, `platePivot`, `perspectiveGag`, `cardFlip`, `typoShuffle`, `fragmentTitle`, `scanBehindCopy`, `bodyReplay`, `luminousTag`, `fringedHook`.
Params: `{ recipe, title?, label?, items?, text?, color?, color2?, glowColor?, value?, suffix?, pct?, glyph?, icon?, focusIndex? }`.

## Round 7 DNYX Showcase Reel

All 42 `kind: "recipe"` components, dynamic backgrounds, focus moments (including `darkGlow`), and the pale `#F4F5F7` DNYX palette rendered together with continuous 48 kHz music (`check-audio-continuity.py`: `ok: true`, `0` dropouts):

- Release: https://github.com/motionssalt/saltylessons/releases/tag/round7-dnyx-showcase-50483892007-1
- Assets: `round7-dnyx-showcase.mp4`, `round7-dnyx-pale.png`, `round7-dnyx-darkglow.png`, `round7-dnyx-cardfan.png`, `round7-dnyx-luminoustag.png`, `round7-dnyx-continuity.json`
