# SaltyLessons motion library

Make one visual argument per scene. JSON is validated by `lessons/lesson.schema.json` and `node scripts/validate.mjs`. The full scene and action catalogue is represented in `lessons/library-demo/lesson.json`; `equation-demo` shows the separate layouts. A scene has `heading`, `seconds` (minimum hold), `actions`, and either `narration` or `beats`. Set `beats` to timed speech units with `text`, an optional `pause`, and the list of action indices that should begin during that audio. Where more than one action maps to a beat, the engine spaces those starts evenly; use one action per beat for precise sync. Untimed scenes use authored `start` offsets.

All actions accept `kind`, `start` (seconds), optional `seconds` (animation duration), `color`, `pop` and `sfx`. Teal marks a confirmed move, gold focus or a question, rose an error. Blank space is deliberate. The stock grid uses bounded slots in the two aspect ratios; a diagram occupies its own slot unless a component explicitly draws an overlay.

| Kind | Parameters and use |
| --- | --- |
| `write` | `text`: one short line. Hershey centerline paths draw one pen stroke at a time. |
| `math`, `equation` | `tex`: MathJax SVG; ordered reveal of typeset notation. Put each worked step in a separate action. `equation` optionally carries a highlighted term (`carry`, `sourceRow`) from an earlier row; author the target row in TeX. |
| `cancel`, `cross` | Animate a slash or an X. Rose is useful for the mistake case. Stock paths are standalone marks, not automatic term overlays. |
| `circle`, `underline`, `highlight` | Animated emphasis marks. The stock variants use fixed shapes and occupy their own slots. |
| `arrow`, `pointer` | Direction and change-of-attention cues; the pointer is angled. |
| `numberLine` | `from`, `to` from −6 to +6. Draws a jump, including reverse motion. |
| `graph` | `points` as `[x,y]` pairs within −2.7..2.7. Draws a line through the points. Label magnitude and units separately when they matter. |
| `geometry` | Sketches a right triangle with base and height labels. |
| `diagram`, `swap` | `words`: two or three short labels. Bracket an English clause, or animate a swap of the first two labels. |
| `story` | Animated two-stop scene: `prop` selects car, person, coin, clock, or box; `reverse` switches direction. Narration supplies the units. |
| `countdown` | `seconds`: integer suggested. Match the following beat's pause to a real practice window. |
| `recap` | `text`: one short recall cue. |
| Scene transition | Every scene fades in over nine frames; the board/footer stay consistent. |

CC0 effects `write`, `stroke`, `pop`, `whoosh`, `hit`, `correct`, `wrong` are stored in `public/sfx/` with a source manifest. Edge TTS generates sentence metadata; the renderer falls back to offline eSpeak NG and logs the provider. eSpeak is reliable but sounds synthetic. Drafts use half-scale; finals use the full canvas. Render with GitHub Actions or a repository-owned `.ci/render-request.json` push. Tag names include the run and attempt. Releases require sign-in because the repo is private.

For a new component, extend `engine/board.jsx`, the JSON schema and `tests/`; add a library demo scene plus a timed example, and review its portrait and landscape sizing before release. Use `node scripts/validate.mjs` for static guardrails; it does not replace draft frame review. Open `docs/ENGINE_BUILD_PROMPT.md` for the full build spec.

Before final: in the lesson `STATE.json`, set `approvals.long` and/or `approvals.teaser` to an object with `draftRun`, `lessonSha256` (the `sha256sum` of the current lesson JSON), and `math`, `facts`, `visual`, `audio`, `sync` true **only after** those checks. Review the draft MP4 rather than relying solely on sampled stills. CI also checks output dimensions, expected audio track, peak/mean levels and captions. Re-review a draft if the lesson changes.
