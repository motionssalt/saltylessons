# SaltyLessons Quality Gate

> For new v2 lessons, follow the Round 6 chunk workflow in [`ROUND_6_CHUNKS.md`](ROUND_6_CHUNKS.md); the existing expressive blueprint and teaching safeguards still apply.

Every non-exempt `syncVersion >= 3` lesson must pass **all** checks below before a `final` (1080p) render is permitted. Many also run automatically before `draft` renders so wasted Actions minutes are avoided.

---

## Pre-Render Gates (Run Locally & Before TTS)

| Check | Script | What Fails the Build |
| --- | --- | --- |
| **Expressive Blueprint gate (B1–B3)** | `scripts/blueprint-gate.mjs` + `lessons/blueprint.schema.json` | Missing `BLUEPRINT.md` / `blueprint.json` (or `.teaser` equivalents), missing Imagination Rule header, banned self-censoring phrase (`keep simple`, `static for now`, etc.), missing signature moment per concept, narration claiming camera move with static camera, low camera/motion/emotion variety, missing 3D spec for spatial concepts, blueprint committed **after or in same commit as** `lesson.json`, any `planned` beat left unbuilt, coverage mismatch (missing mapped scene/camera/3D/SFX), `> 10%` substituted beats, or `extreme` beat substituted without `>= 2` serious attempts in `deviations.json`. |
| **Boundary gate** | `scripts/beat-plan.mjs` + `checkBoundaries` in `scripts/blueprint-gate.mjs` | A beat without `boundary.type`; a transition on a `continuation` (plan or built scenes); a continuation whose built scenes do not keep every on-screen element (same `carryId`); a `scene_change` with `none`, without a written reason, with a bare `cut`/`fade`, or over an unchanged element set; consecutive scene changes sharing a transition; a transition used more than twice; more than half of the boundaries being scene changes. |
| **Schema validation** | `scripts/validate.mjs` + `lessons/lesson.schema.json` | Invalid fields, missing required properties, `voice` outside `["adrian", "sarah"]`, `kinetic` missing `text`, `text` over length cap, `scene3d` missing `shape`, hand-typed `start` on `syncVersion: 3`. |
| **Signature voice gate** | `scripts/voice-gate.mjs` | Missing `voice`, voice not in `voices/VOICES.json` (`adrian` or `sarah`), missing or short `voice_choice_reason` (`< 20` chars), or teaser voice mismatching `long`. |
| **Mandatory `docs_read` gate** | `scripts/docs-gate.mjs` | Missing `STATE.json` `docs_read` section, any doc from `docs/START_HERE.md` (including **`docs/BLUEPRINT_GUIDE.md`**) omitted, missing/short takeaway (`< 12` chars), or **stale SHA-256 hash** (a doc was updated after the agent recorded reading it). *(Blocks `final` renders; run manually before `draft`.)* |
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

1. **`BLUEPRINT.md` + `blueprint.json`** (and `.teaser` equivalents when rendering teaser) missing, invalid, committed after `lesson.json`, containing any `planned` beat, missing mapped scene/camera/3D/SFX coverage, or exceeding the `10%` substitution budget. *(Pre-Round-5 archived lessons still check `STORYBOARD.md`.)*
2. **`reports/<slug>/BLUEPRINT_REPORT.md`** missing, `< 150` chars, or lacking planned/built/substituted counts, Round 4 motion-energy summary, or second-look cold review.
3. **`STATE.json` `approvals.<format>`** missing, stale `lessonSha256`, missing numeric `draftRun`, any of `math`/`facts`/`visual`/`audio`/`sync` not `true`, or frame-review `notes` `< 12` characters.
4. **`STATE.json` `docs_read`** missing, incomplete (must include `docs/BLUEPRINT_GUIDE.md`), short takeaway, or stale SHA-256 hash (`scripts/docs-gate.mjs`).
5. **`ttsModel`** is not `"s3-pro-free"`.
6. **`syncVersion`** is `< 3`.
7. **Lesson is flagged `archivedPreRound3`.**

---

## Post-Render Video & Audio Gates (`scripts/verify-video.sh`, `scripts/beat-frames.sh`, `scripts/blur-check.py`, `scripts/mixer.py`)

| Check | What Fails the Build |
| --- | --- |
| **Beat frame grabs** | `scripts/beat-frames.sh` writes start, middle, and end frames for every blueprint beat (`out/beats-<slug>-<format>/` in CI; archived to `reports/<slug>/beats/<format>/` for review). |
| **Video stream & dimensions** | Wrong resolution (`1920×1080` / `1080×1920` for `final`; half for `draft`), missing audio stream, duration mismatch, or unparseable MP4. |
| **Programme loudness** | Final muxed audio outside **`-15.5` to `-12.5 LUFS`**, or true peak **`> -1.0 dBTP`**. |
| **Voice stem loudness** | Voice stem outside **`-14 ± 1 LUFS`**. |
| **Music ducking balance** | Ambient music louder than **`-20 dB`** vs voice during speech (target `-27` to `-20 dB`), or dropping below `-9 dB` relative to nominal bed level outside `music.plannedSilences` / final fade. |
| **SFX peak limit** | Any foley stem exceeding **`-20.0 dBFS`** peak (mixer limits to `-20.5 dBFS`). |
| **Phone blur legibility** | `scripts/blur-check.py` flags illegible text/strokes on sampled frames downscaled to ~400 px width. |
| **Visual contact-sheet & cold blueprint pass** | Agent must visually inspect draft contact sheets + beat frame grabs against `BLUEPRINT.md` cold, fix weaker beats, and record findings in `reports/<slug>/BLUEPRINT_REPORT.md` before setting `approvals.<format>.visual = true`. |

---

## Running All Local Gates

```bash
npm test
node scripts/validate.mjs
node scripts/visual-review.mjs <slug>
node scripts/docs-gate.mjs <slug>
node scripts/blueprint-gate.mjs <slug> <long|teaser|both> --stage=build
node scripts/blueprint-gate.mjs <slug> <long|teaser|both> --stage=final
python3 tests/validate_research.py
```

To print current doc hashes for `STATE.json` `docs_read`:

```bash
node scripts/docs-gate.mjs --hashes
```

### Round 6 chunk preflight

Canonical assembly checks every chunk’s narration against its final script span, and rejects spans that omit any spoken words. Each selected preview verifies blueprint-before-source commit order and scene, camera, 3D and explicit Foley coverage before any TTS call. Other chunks need reviewed plans, not completed scene source. Passing source preflight does not replace the audio/video evidence required by the final gate.

### Round 6 closeout additions

- **Modern camera-mode match (`scripts/blueprint-gate.mjs`):** When a non-substituted beat plans `whipPan`, `dollyZoom`, `rackFocus`, `handheld`, or `punchIn`, at least one mapped scene in `lesson.json` must use that exact `camera.mode`.
- **Measured SFX-to-motion sync & mix verification (`scripts/verify-sfx-sync.mjs`):** Validates a rendered release's `mix-plan.json`, `mix-report.json`, `sync-report.json`, and `motion-report.json` against loudness (`-15.5..-12.5 LUFS`), true peak (`<= -1.0 dBTP`), music-under-speech (`-27..-20 dB`), SFX peak (`<= -20.0 dBFS`), SFX-vs-voice (`<= -15 dB`), rendered event count, and per-cue word sync windows. Usage:
  ```bash
  node scripts/verify-sfx-sync.mjs --dir <dir> --slug <slug> --format long --release <tag> --out-json reports/<slug>/SFX_SYNC_REPORT.json --out-md reports/<slug>/SFX_SYNC_REPORT.md
  ```

### Audio Continuity Gate (Kept From Round 7 / D1)

- **`scripts/check-audio-continuity.py`:** runs automatically inside `scripts/render.mjs` on **both** the isolated music stem (`<base>-music.wav`) and the final MP4/mix audio (`<slug>-<format>.mp4`). Fails on duration mismatch, opening silence, unplanned dropouts outside `music.plannedSilences` and the final fade, unplanned restarts (cross-correlation `>= 0.72`), or seam clicks (`>= 0.08 FS`).
- **`tests/audio-continuity.test.mjs`:** asserts zero `<Audio>` tags exist anywhere in `engine/` and verifies the continuity rules.
- **`docs_read`:** `scripts/docs-gate.mjs` includes `docs/AUDIO_ARCHITECTURE.md` for new lessons (`CURRENT_DOCS`).

### Round 7 Regression Guard (`scripts/round7-guard.mjs`)

- Blocks any active/new lesson, `engine/`, `site/template.md`, or active core doc from referencing removed Round 7 components (`kind: "recipe"`, `dnyx-recipes`, `DynamicBackground`, `FocusMomentOverlay`, `backgrounds.jsx`, `focusMoment`, `round7-dnyx-showcase`) or rejected docs (`docs/LIMITS_AUDIT.md`, `docs/PALETTE.md`).
- Adds **no new limits on motion** beyond earlier rounds' rules.
- Archived historical Round 7 slugs (`standing-wave-nodes`, `rule-of-thirds-tension`, and `math-course-level-1..6`) remain intact for history only and are exempt from the active guard.
