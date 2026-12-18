# SaltyLessons motion & story library

Make one visual argument per scene. JSON is validated by `lessons/lesson.schema.json` and `node scripts/validate.mjs`.
Reference reels: `lessons/motion-demo/lesson.json` (F4 motion presets/camera/impacts), `lessons/library-demo/lesson.json` (all visual & story primitives), and `lessons/equation-demo/lesson.json`.

## Scene & Beat Structure

- **Scene fields:** `heading`, `seconds` (minimum hold; Gemini TTS extends automatically to measured audio), `actions`, `beats` (or `narration`), `transition` (`slideLeft` | `wipe` | `zoomThrough` | `carry`), `camera` (`static` | `followActive` | `pushIn` | `pan` | `pullBack`, or object `{ mode, zoom, fromZoom, fromX, toX }`), `focusMode` (`active` dims completed rows | `all` keeps all visible actions bright), `layout` (`stack` | `split`).
- **Beat fields:** `text`, `delivery` (`hook` | `obstacle` | `story` | `explain` | `hard_step` | `pre_reveal` | `reveal` | `practice` | `recap`), optional `style`, `prePause` (measured silence before speaking—use before reveals), `pause` (after speaking), and `actions` (indices).
- **Action motion fields:** `preset` (`pop` | `settle` | `drop` | `stretch` | `slideLeft` | `slideRight`), `entrance`, `exit` (`shrinkPop` | `slideLeft` | `dropOut` | `none`), `steady` (true keeps working math steps steady with `settle`), `impact` (`"reveal"` | `"mistake"` | `"none"` — subtle shake, flash ring, particles + matched SFX), `keepBright`, `carryId` (glides element into matching `carryId` in next scene), `at` (word/phrase anchor inside beat text aligned via speech envelope), `delay`, `pos` (`{ x, y, w, h }` normalized `0..1` inside safe area).

## Action Catalogue

| Kind | Parameters and use |
| --- | --- |
| `write` | `text`: single-line Hershey strokes with variable speed & glowing pen nib. |
| `math`, `equation` | `tex`: MathJax SVG rendered glyph-by-glyph in TeX reading order with moving pen tip (no mid-glyph clipping). Put each worked step in its own steady action (`steady: true`). `equation` supports `carry` + `sourceRow`. |
| `cancel`, `cross` | Animated slash or X (rose for mistake cases). |
| `circle`, `underline`, `highlight` | Animated emphasis marks. |
| `arrow`, `pointer` | Direction & attention cues with spring/whoosh arrival. |
| `numberLine` | `from`/`to` or multi-jump `jumps: [{ from, to, label }]` from −6 to +6, with moving tracer, origin gold marker, and signed colors. |
| `graph` | `points` as `[x,y]` pairs within `−2.7..2.7`. |
| `geometry` | Right triangle with base & height labels. |
| `diagram`, `swap` | `words` (2–3 labels, auto-scaled to fit boxes); `swap` arcs the first two labels smoothly past each other. |
| `story` | Rich layered vector scenes (`prop`: `car`, `person`, `money`/`coin`, `clock`, `scales`, `numberLine`, `box`). Car has rotating wheels, suspension bounce, headlights, parallax posts, `facing`, `rewind`, `labels`, `label`. Person has articulated stride & `reaction` (`walk`, `think`, `aha`, `oops`). Money spins coins & stacks cash. Clock sweeps hands forward/backward (`reverse`). Scales pivot with counter-rotating pans (`leftLabel`, `rightLabel`, `tiltFrom`, `tiltTo`). |
| `countdown` | `seconds`: animated radial ring with per-second tick pop and clean exit when time ends (never freezes on `0`). |
| `recap` | `text`: elastic stretch takeaway card (`KEEP THIS`). |

## Voice, Audio & Quality Gate

- **Voice:** Gemini TTS (`gemini-3.8-flash-tts`, warm `Charon` voice) in `scripts/voice.py` with key rotation across `GEMINI_API_KEY_1..6` and `GEMINI_API_KEY_BACKUP` fallback only when all 6 fail. No robotic fallback: total failure aborts the render. Audio lines are cached by SHA-256 of `(model, voice, style, text)` in `.cache/voice/`.
- **SFX:** Bundled CC0 sounds in `public/sfx/` (`write`, `stroke`, `pop`, `whoosh`, `hit`, `correct`, `wrong`). Impact actions pair automatically with `hit`/`correct`/`wrong`; pass `sfx: "none"` to silence an action.
- **Final gate:** Before `quality=final`, record `approvals.<format>` in `lessons/<slug>/STATE.json` with `draftRun`, `lessonSha256`, and `math`, `facts`, `visual`, `audio`, `sync` set to `true` only after reviewing the draft MP4 frames and audio.

## Mandatory Storyboard & Frame-Revision Workflow

1. **Storyboard before JSON:** Create `lessons/<slug>/STORYBOARD.md` planning each scene's spoken line, `delivery` style, visual move, reason for the move, camera/transition, and sound. `scripts/final-gate.mjs` blocks `quality=final` if `STORYBOARD.md` is missing or empty.
2. **Expressive motion & stories:** Avoid dumping actions at `start: 0` on static rows. Use spring presets (`pop`, `settle`, `drop`, `stretch`), camera moves (`pushIn`, `pan`, `pullBack`, `followActive`), `impact` bursts on mistakes/reveals, `carryId` cross-scene bridges, steady worked steps (`steady: true`), and layered story scenes (`car`, `person` reactions, `money`, `clock`, `scales`, `numberLine`).
3. **Gemini TTS only:** Set `"voice": "Charon"` and `"ttsModel": "gemini-3.8-flash-tts"`, with `delivery` presets (`hook`, `obstacle`, `story`, `explain`, `hard_step`, `pre_reveal`, `reveal`, `practice`, `recap`), `prePause` before reveals, and `at` word anchors.
4. **Inspect & revise before final:** Render `quality=draft`, extract and inspect frames across every scene for pacing, margins, clipping, overlaps, and sync. Revise until genuinely engaging, log frame-review `notes` and `revisions` in `STATE.json`, then run `quality=final`.
