# SaltyLessons Quality Gate

Every non-exempt `syncVersion >= 3` lesson must pass **all** checks below before a `final` (1080p) render is permitted. Many also run automatically before `draft` renders so wasted Actions minutes are avoided.

---

## Pre-Render Gates (Run Locally & Before TTS)

| Check | Script | What Fails the Build |
| --- | --- | --- |
| **Schema validation** | `scripts/validate.mjs` + `lessons/lesson.schema.json` | Invalid fields, missing required properties, `voice` outside `["adrian", "sarah"]`, `kinetic` missing `text`, `text` over length cap, `scene3d` missing `shape`, hand-typed `start` on `syncVersion: 3`. |
| **Signature voice gate** | `scripts/voice-gate.mjs` | Missing `voice`, voice not in `voices/VOICES.json` (`adrian` or `sarah`), missing or short `voice_choice_reason` (`< 20` chars), or teaser voice mismatching `long`. |
| **Mandatory `docs_read` gate** | `scripts/docs-gate.mjs` | Missing `STATE.json` `docs_read` section, any doc from `docs/START_HERE.md` omitted, missing/short takeaway (`< 12` chars), or **stale SHA-256 hash** (a doc was updated after the agent recorded reading it). *(Blocks `final` renders; run manually before `draft`.)* |
| **Freshness & metaphor gate** | `scripts/freshness-check.mjs` | `concept` scene missing `metaphor: { id, why_this_visual }`, or reusing a metaphor ID / hero visual signature from the previous 5 lessons in `lessons/HISTORY.json` without `reuse_reason`. |
| **Immersion & `enacts` gate** | `scripts/immersion-check.mjs` | Action missing concrete `enacts` sentence, or narration claiming zoom / 3D / slicing / rotation / motion without a matching animated mechanism. |
| **Legibility & layout review** | `scripts/visual-review.mjs` + `scripts/legibility-check.mjs` | Any text `< 26 px`, label `< 36 px`, equation `< 64 px`, stroke `< 3 px` at 1080p, banned `"KEEP THIS"` text, action extending into bottom `18%` player safe zone, horizontal overflow, or unintentional sibling overlap (`> 28%`). |
| **Verbatim script gate (stage 1)** | `scripts/script-gate.mjs` | Missing `SCRIPT.md` (or `SCRIPT.teaser.md`), or any spoken word dropped, reordered, summarized, or altered compared to `beat.text`. |

---

## Post-TTS / Pre-Video Gates (Run Inside `scripts/render.mjs`)

| Check | Script | What Fails the Build |
| --- | --- | --- |
| **Length & pacing gate (stage 2)** | `scripts/script-gate.mjs` | Measured duration outside **`0.85–1.35 × T_expected`**, any concept `< 30 s`, any worked step `< 10 s`, teaser outside **`60–120 s`**, pace outside **`95–165 WPM`**, or `tempo > 1.05`. |
| **Word-bound sync gate** | `scripts/sync-check.mjs` + `scripts/align.py` | Alignment source is `estimate` on a `final` render, unbound cues on `syncVersion: 3`, `noun` outside `[-350, 0] ms`, `count` outside `[-100, +100] ms`, `punch` outside `[0, +300] ms`, or scene cut silence `< 400 ms`. |
| **Motion energy & clutter plan** | `scripts/motion-plan.mjs` | More than `6` simultaneous groups, missing energy report generation, or invalid keyframe timing. Writes `out/<slug>-<format>-motion-report.json` (`energyScore`, `eventsPer10s`, `longestStillnessSec`, `kineticWords`, `emphasisWords`, `hasCarryIn/Out`, `hasParallax`). Automatically caps impact shakes at `1 / 20 s`. |

---

## Final-Only Release Gate (`scripts/final-gate.mjs`)

A `final` render (`1920×1080` / `1080×1920`) is additionally blocked if any of these fail:

1. **`STORYBOARD.md`** missing or `< 40` characters.
2. **`STATE.json` `approvals.<format>`** missing, stale `lessonSha256`, missing numeric `draftRun`, any of `math`/`facts`/`visual`/`audio`/`sync` not `true`, or frame-review `notes` `< 12` characters.
3. **`STATE.json` `docs_read`** missing, incomplete, short takeaway, or stale SHA-256 hash (`scripts/docs-gate.mjs`).
4. **`ttsModel`** is not `"s3-pro-free"`.
5. **`syncVersion`** is `< 3`.
6. **Lesson is flagged `archivedPreRound3`.**

---

## Post-Render Video & Audio Gates (`scripts/verify-video.sh`, `scripts/blur-check.py`, `scripts/mixer.py`)

| Check | What Fails the Build |
| --- | --- |
| **Video stream & dimensions** | Wrong resolution (`1920×1080` / `1080×1920` for `final`; half for `draft`), missing audio stream, duration mismatch, or unparseable MP4. |
| **Programme loudness** | Final muxed audio outside **`-15.5` to `-12.5 LUFS`**, or true peak **`> -1.0 dBTP`**. |
| **Voice stem loudness** | Voice stem outside **`-14 ± 1 LUFS`**. |
| **Music ducking balance** | Ambient music louder than **`-20 dB`** vs voice during speech (target `-27` to `-20 dB`), or failing to mute during countdowns. |
| **SFX peak limit** | Any foley stem exceeding **`-20.0 dBFS`** peak (mixer limits to `-20.5 dBFS`). |
| **Phone blur legibility** | `scripts/blur-check.py` flags illegible text/strokes on sampled frames downscaled to ~400 px width. |
| **Visual contact-sheet pass** | Agent must visually inspect draft contact sheets / review PNGs (helper: `reference/motion-skills/skills/explainer-video/scripts/contact-sheet.sh`) before setting `approvals.<format>.visual = true`. |

---

## Running All Local Gates

```bash
npm test
node scripts/validate.mjs
node scripts/visual-review.mjs <slug>
node scripts/docs-gate.mjs <slug>
python3 tests/validate_research.py
```

To print current doc hashes for `STATE.json` `docs_read`:

```bash
node scripts/docs-gate.mjs --hashes
```
