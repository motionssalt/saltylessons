# SaltyLessons Round 3 Motion, Visual & Audio Library

Make **one big visual idea per screen**. Every cue must *enact* what the narrator says—never dump static rows or small caption/tip cards. JSON is validated by `lessons/lesson.schema.json`, `node scripts/validate.mjs`, `node scripts/visual-review.mjs <slug>`, and `scripts/final-gate.mjs`.

**Reference reels:**
- `lessons/benchmark-3-v2/lesson.json` — 3D mountain hill orbit + tilted slice + 80× `graph2` zoom + Fish Audio (`adrian`)
- `lessons/motion-immersion-demo/lesson.json` — 3 motion personalities, 75× zoom-through-scales, 3D cone slice, 3D paraboloid + vehicle + clock
- `lessons/your-youre-v2/lesson.json` — contraction tiles, balance-scale swap test, syntax tree, `sarah` voice
- `lessons/negative-times-negative-v2/lesson.json` — 11+ min full-length lesson (`long`) + 1080×1920 standalone `teaser`

---

## Light Theme & Phone-First Floors (`engine/theme.mjs`)

- **Default theme:** `"theme": "light"` (cream paper `#FAF7F2`, dot grid `#E2DFD7`, charcoal ink `#1A1A1A`, terracotta gold `#E75E2E`, cobalt teal `#2E50E9`, rose `#C62845` for mistakes). Never use the legacy dark board on new lessons.
- **No `KEEP THIS` / `recap` card:** The `recap` action kind and all small caption/tip/note boxes are **deleted** and rejected by schema + legibility checks. Deliver takeaways through the main visuals, narration, and the closing scene.
- **Phone legibility floors (at 1080p, automatically checked):**
  - Body text: `>= 26 px`
  - Labels & generator text (`data-role="label"`): `>= 36 px`
  - Equations / display formulas: `>= 64 px`
  - Graph / diagram strokes: `>= 3 px`
  - Safe margins: `8%` sides (`128 px` landscape, `88 px` vertical); bottom `18%` clear for player controls.
  - Automated ~400 px blur check (`scripts/blur-check.py`) runs on every rendered video.

---

## Top-Level, Scene & Beat Fields

- **Top-level:** `title`, `voice` (default `"adrian"`, second `"sarah"`, also `"ethan"`, `"hannah"`, `"laura"`, `"jordan"`, `"selene"` or 32-hex Fish `reference_id`), `ttsModel: "s3-pro-free"` (**never** paid `s3-pro` or `drama-3`), `syncVersion: 3`, `theme: "light"`, `music: { enabled, mood, variant? }` (`mood`: `calm` | `curious` | `tense` | `resolve`), `sfx: "foley" | "none"`, `formats: { long, teaser? }`.
- **Scene:** `heading` (max 42 chars, shown in top-left chapter tag `N° 01 · HEADING`), `concept` (scenes sharing an id are summed for the 30 s minimum), `step` (`true` for worked steps, min 10 s), `seconds` (extended automatically to fit measured Fish Audio + last keyframe), `beats`, `actions`, `transition` (`slideLeft` | `wipe` | `zoomThrough` | `carry`), `camera` (`static` | `followActive` | `pushIn` | `pan` | `pullBack` | `zoomFocus`, or `{ mode, zoom?, fromZoom?, toZoom?, fromX?, toX?, focusX?, focusY?, fromSec?, toSec? }`), `focusMode` (`active` | `all`), `layout` (`stack` | `split`), `metaphor: { id, why_this_visual, reuse_reason? }` (checked against the prior 5 lessons in `lessons/HISTORY.json`), `mood?`, `musicMute?`, `sfx?`, `bigHeading?`.
  - *Tip:* When pairing `graph2` zoom keys with a right-column equation, keep `zoomFocus.toZoom <= 1.05` (`focusX ~ 0.44`) so the right column stays inside the frame while `graph2` itself zooms smoothly to `50×–80×`.
- **Beat:** `text` (must match `SCRIPT.md` verbatim for `long` / `SCRIPT.teaser.md` for `teaser`), `actions` (indices), `delivery` (`hook` | `obstacle` | `story` | `explain` | `hard_step` | `pre_reveal` | `reveal` | `practice` | `recap`), `prePause` (silence before speaking, e.g. `0.25–0.45` s before reveals), `pause` (after speaking; scene cuts require `>= 400 ms` silence), optional `fishTags` (e.g. `["[curious]"]`), optional `style`.

---

## Word-Bound Sync & Keyframes (`syncVersion: 3`)

Hand-typed `start` seconds are rejected. Bind every action and keyframe to a word in its beat; `scripts/voice.py` runs `faster-whisper` forced alignment and writes exact resolved timestamps (`start`, `parkAt`, and `keyTimes`):

- **`cue: { word, nth?, rule? }`**
  - `noun` — starts **200 ms before** the word
  - `count` — starts **on** the word
  - `punch` — starts **150 ms after** the word
- **`park: { word, nth? }`** — shrinks a solved step (`1 -> 0.28`) toward the top-left and dims to `30%` when spoken.
- **`init` & `keys: [{ cue: { word, nth?, rule?, beat? }, set: { ... }, dur?, ease?, delay?, sfx? }]`** — choreographs generator and `scene3d` state word by word. `ease`: `editorial` (default, zero bounce), `morph`, `linear`, `spring` (~9% expressive overshoot), `tactile` (<=3% overshoot).
- **`enacts` (required on every Round 3 action):** 1 concrete sentence describing what actually changes/moves on screen to match the spoken beat. `scripts/immersion-check.mjs` fails narration claiming zoom, 3D, slicing, rotation, or motion without a matching animated mechanism.

---

## Motion Personalities (`engine/presets.mjs` & `engine/motion.mjs`)

- **Editorial (`settle`, `steady: true`):** Working text, equations, and diagrams — steady deceleration, zero bounce.
- **Tactile (`pointer`, `arrow`, `circle`):** Crisp spring (`<= 3%` overshoot).
- **Expressive (`pop`, `drop`, `stretch`, `impact`):** Tactile objects, labels, answers, reveals, and mistakes — anticipation, `8–12%` overshoot, and subtle decaying `4–8 px` / `200–300 ms` impact shake (`impact: "reveal" | "mistake"`). Automatically rate-limited to **at most once per 20 s** by `scripts/motion-plan.mjs`.
- **Other action fields:** `pos: { x, y, w, h }` (normalized `0..1` inside safe area), `exit` (`shrinkPop` | `slideLeft` | `dropOut` | `none`), `keepBright`, `carryId` (bridges matching element across scenes), `noShake`, `delay`, `sfx`.

---

## Action Catalogue

| Kind | Parameters and use |
| --- | --- |
| `write` | `text` (max 54 chars): Hershey stroke lettering, vertically centered in its box. |
| `math`, `equation` | `tex`: MathJax SVG rendered glyph-by-glyph (`>= 64 px` at 1080p). Use `steady: true` for worked steps. `equation` supports `carry` + `sourceRow`. |
| `visual` | `gen` (one of the 14 generators below) + `props` + `init` + `keys`. |
| `scene3d` | `shape` (required): `cube`, `sphere`, `cylinder`, `cone`, `torus`, `prism`, `paraboloid`, `saddle`, `hill`, `sinewave`, `plane`, `vectors`. Rendered via Three.js (`swangle` on CI) with `props` (`label`, `sliceTiltDeg`, `sliceColor`, `vectors`, etc.) and `init`/`keys` (`orbitDeg`, `elevDeg`, `spinDeg`, `camDist`, `cut`, `xProbe`, `yProbe`, `reveal`). |
| `cancel`, `cross` | Animated slash or X (`color: "rose"` for mistakes). |
| `circle`, `underline`, `highlight` | Animated emphasis marks (do not count as overlap blockers). |
| `arrow`, `pointer` | Direction & attention cues (default foley: soft `paper` slide). |
| `numberLine` | `from`/`to` or `jumps: [{ from, to, label }]` in `−6..+6` with tracer and origin marker. |
| `graph` | Simple `[x,y]` polyline in `−2.7..2.7`. Prefer `visual` `gen: "graph2"` for equations & zoom. |
| `geometry` | Right triangle with base & height labels. |
| `diagram`, `swap` | `words` (2–3 labels); `swap` arcs the first two labels past each other. |
| `story` | Legacy vector props (`car`, `person`, `coin`, `money`, `clock`, `scales`, `numberLine`, `box`). Prefer the keyframeable `visual` generators below. |
| `countdown` | `seconds`: radial timer ring with tick pop; music automatically mutes during silent timers. |

### Parameterized `visual` Generators (`engine/visuals.jsx`)

| `gen` | Purpose | Key `props` / animated `init` & `keys` state |
| --- | --- | --- |
| `graph2` | Smooth curve that draws itself & **re-samples at any zoom scale** (`1×` to `100×+`) | `props`: `fn` (expr in `x`), `xr`, `yr`, `focus: [x,y]`, `curveColor`. `state`: `draw`, `x`, `tangent` (`0..1`), `zoom` (`>=1`), `slopeLabel`. |
| `chips` | Counters (dots/blocks) that count up, highlight, cancel in pairs, or regroup | `props`: `pos`, `neg`, `style`, `label`. `state`: `show`, `cancel`, `hl`. |
| `meter` | Gauge / thermometer / battery bar filling to target | `props`: `min`, `max`, `unit`, `marks`, `label`. `state`: `value`. |
| `tiles` | Letter/word/fraction blocks (`string` or `{ t, alt }`) that assemble, swap, or morph | `props`: `tiles` (or `words`), `swap: [idx...]`. `state`: `gap`, `show`, `swap`, `hl`, `alt`, `mark` (`ok`\|`bad`). |
| `tree` | Sentence syntax tree or factor tree in open editorial nodes | `props`: `root`, `nodes`, `edges`. `state`: `show`, `hl`. |
| `timeline` | Self-drawing axis with timed event callouts (`>= 36 px`) | `props`: `events: [{ t, label, sub? }]`. `state`: `show`, `progress`. |
| `shape` | Polygon with `>= 36 px` vertex labels & `>= 3 px` ticks | `props`: `sides`/`pts`, `labels`. `state`: `draw`, `rot`, `scale`, `hl`. |
| `fractionbar` | One whole sliced into equal parts and shaded | `props`: `cuts`, `label`. `state`: `cuts`, `shaded`, `draw`. |
| `ladder` | Pattern rows climbing/descending step by step | `props`: `rows`, `label`. `state`: `show`, `hl`. |
| `turn` | Number line with half-turn rotation arrow | `props`: `min`, `max`, `val`, `label`. `state`: `angle`, `val`, `show`. |
| `balance` | Balance scale with tilting beam & hanging labeled pans | `props`: `leftLabel`, `rightLabel`, `label`. `state`: `tilt`, `leftLabel`, `rightLabel`. |
| `clock` | Clock hands sweeping forward or backward (rose for negative minutes) | `props`: `label`. `state`: `minutes`, `label`. |
| `vehicle` | Car driving forward/backward on a numbered velocity track | `props`: `dir`, `label`. `state`: `x` (`0.14..0.86`), `dir`, `label`. |
| `person` | Articulated figure on stage (auto-scales in tall boxes) | `props`: `pose`, `label`. `state`: `x`, `dir`, `pose` (`stand`\|`walk`\|`think`\|`aha`\|`oops`), `thought`. |

---

## Voice, Foley & Ambient Music (`scripts/voice.py`, `scripts/mixer.py`)

- **Primary voice — Fish Audio:** `POST https://api.fish.audio/v1/tts` with header `model: s3-pro-free` (uses `FISH_AUDIO_API_KEY` secret; **never** `s3-pro` or `drama-3`). Gemini TTS (`GEMINI_API_KEY_1..6`, `GEMINI_API_KEY_BACKUP`) is fallback only. No robotic TTS fallback. Cached in `.cache/voice/` by SHA-256 of `(provider, model, voice, style, text)` — 0 API calls on re-runs with unchanged spoken text.
- **Approved voices:** `adrian` (default, speed `0.90`), `sarah` (second option, speed `0.86`), plus `ethan`, `hannah`, `laura`, `jordan`, `selene` (auditioned in `fish-voice-audition-v1`).
- **Tactile foley (`public/sfx/`):** `write`, `stroke`, `pencil`, `pop`, `paper` (soft paper slide — replaces cartoon whooshes), `tick`, `thud`, `chime`, `hit`, `correct`, `wrong`, or `none`. Limited to `-20.5 dBFS` peak (CI gate fails above `-20.0 dBFS`).
- **Ambient music beds (`public/music/`):** Committed royalty-free beds `{calm,curious,tense,resolve}-{0,1}.mp3` (variant auto-selected by lesson hash for variety). Normalized below `-14 LUFS` voice, ducked `-3 dB` under speech (measured `-27` to `-20 dB` vs voice), swells `+3 dB` in pauses, dips on punchlines/mistakes, mutes on `musicMute: true` or countdown timers.
- **Loudness fail gate:** Voice `-14 ± 1 LUFS` mono high-passed at 80 Hz; final muxed programme `-15.5` to `-12.5 LUFS`; true peak `<= -1.0 dBTP`.

---

## Mandatory Pre-Render & Release Workflow

1. **Verbatim script (`SCRIPT.md` / `SCRIPT.teaser.md`):** Save the full input script with `## Concept:` and `### Step:` markers. Never compress or omit lines; `scripts/script-gate.mjs` checks verbatim inclusion and enforces measured `actual / T_expected` inside `0.85–1.35`, `>= 30 s` per concept, `>= 10 s` per worked step (teaser: `60–120 s`).
2. **Timed storyboard (`STORYBOARD.md`):** Plan every scene's unique visual metaphor (`why_this_visual`), spoken lines, `delivery` style, `cue`/`keys`, `enacts`, camera/transition, and foley.
3. **Validate locally:**
   ```bash
   npm test
   node scripts/validate.mjs
   node scripts/visual-review.mjs <slug>
   python3 tests/validate_research.py
   ```
4. **Render `draft` & inspect frames:** Dispatch `Render lesson` (`quality=draft`, 960×540 / 540×960). Download review PNGs, `cue-frames-*.zip`, `mix-report.json`, and `sync-report.json`. Inspect frames across scenes (and at ~400 px phone width) for animation progress, clipping, overlap, sync, and readability. Log revisions in `lessons/<slug>/STATE.json`.
5. **Approve & release `final`:** Record `approvals.<format>` in `STATE.json` with `draftRun`, exact current `lesson.json` SHA-256, `math/facts/visual/audio/sync: true`, and frame-review `notes`. Append the slug to `lessons/HISTORY.json`. Render `quality=final` (1920×1080 / 1080×1920) — use `.ci/render-request.json` when publishing a custom non-prerelease tag. Never overwrite an existing release tag.
