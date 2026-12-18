# Start Here — SaltyLessons Video Production

If you are creating or modifying a SaltyLessons video, **read this document and every document listed below before writing a single line of lesson data**.

The automated render gate (`scripts/docs-gate.mjs`) **blocks final renders** unless your lesson's `STATE.json` includes a `docs_read` entry for every required document below, with a one-line takeaway and its exact current SHA-256 content hash.

---

## Ordered Reading List

Read these in order before planning your lesson:

1. **`docs/START_HERE.md`** *(this file)* — non-negotiable rules and workflow order.
2. **`docs/BLUEPRINT_GUIDE.md`** — the **Imagination Rule**, Expressive Blueprint template (`BLUEPRINT.md` + `blueprint.json`), worked ambitious sample, and the **"no excuses" build rule**.
3. **`docs/VIDEO_CRAFT_GUIDE.md`** — exact numbers for timing, sync, kinetic energy, camera, 3D, sound, music, light theme, and phone legibility.
4. **`docs/SKILLS_DIGEST.md`** — what we adopted and rejected from the `iart-ai/motion-skills` and LottieFiles `motion-design-skill` reference packs, and which rule wins when sources disagree.
5. **`docs/LIBRARY.md`** — every action kind, `visual` generator, `scene3d` shape, `kinetic` style, camera mode, transition, and SFX token, with parameters and examples.
6. **`docs/VOICES.md`** — the **two** signature Fish Audio voices (`adrian` and `sarah`), measured pace/pitch stats, emotion tags, and how to pick one.
7. **`docs/QUALITY_GATE.md`** — every automated check that runs before and during render, and what fails a build.

Also skim **`voices/VOICES.json`** (canonical machine-readable voice config) and the prior 5 entries in **`lessons/HISTORY.json`** (so your visual metaphors are genuinely fresh).

---

## Non-Negotiable Rules (Plain Words)

1. **Expressive Blueprint FIRST — imagine before you build.** After `SCRIPT.md` is final, write `lessons/<slug>/BLUEPRINT.md` and `lessons/<slug>/blueprint.json` (plus `BLUEPRINT.teaser.md` + `blueprint.teaser.json` for a teaser) imagining the best, most expressive animation with **no regard for difficulty**. Commit and push the blueprint **before** writing or committing `lesson.json`. Build exactly what it says — never silently downgrade. Only rare truly impossible beats go in `deviations.json` (max 10%; `extreme` beats need >= 2 serious logged attempts).
2. **Two signature voices only (`adrian` or `sarah`).** Choose one based on subject, level, and mood, and explain why in `voice_choice_reason`. Both `long` and `teaser` always share the same voice. Never add another voice or pick randomly. Always use `ttsModel: "s3-pro-free"` (Fish Audio).
3. **Never compress or rewrite a provided script.** Save finished scripts verbatim in `SCRIPT.md` (and `SCRIPT.teaser.md` if building a teaser). If given a breakdown instead of a script, write a full teachable-pace script first and save it to `lessons/<slug>/script.md` (and `SCRIPT.md`) before building scenes. The length gate checks pacing (`0.85–1.35×` expected duration, `>= 30 s` per concept, `>= 10 s` per worked step; teaser `60–120 s`).
4. **Sync everything to spoken words (`syncVersion: 3`).** Never hand-type `start` seconds. Bind every action and keyframe to a word in its beat via `cue: { word, nth?, rule? }`. Nouns lead (`-200 ms`), counts hit (`-50 ms`), punchlines lag (`+150 ms`). Cuts need `>= 400 ms` of silence.
5. **Bring kinetic energy — without hurting readability.** Use `kinetic` typography for key terms/definitions, `carryId` + `matchCut` for momentum between scenes, continuous camera drift, 3-layer parallax, and secondary motion. Keep **working equations and steps steady and crystal clear**. One primary region moves at a time.
6. **Show what you say (`enacts`) with fresh metaphors.** Every action needs a concrete `enacts` sentence explaining how it visibly acts out the narration. Every concept scene needs a `metaphor: { id, why_this_visual }` that differs from the last 5 lessons in `lessons/HISTORY.json`.
7. **Light paper theme & phone-first sizing.** Use `"theme": "light"` (`#FAF7F2` cream canvas, `#1A1A1A` ink, `#E75E2E` terracotta focus, `#2E50E9` cobalt answers). Floors at 1080p: body `>= 26 px`, labels `>= 36 px`, equations `>= 64 px`, kinetic text `>= 42 px`, strokes `>= 3 px`. Keep `8%` side margins and the bottom `18%` completely clear. Never use `KEEP THIS` or `recap` cards.
8. **Quiet music + tactile foley.** Music stays `-27` to `-20 dB` under voice, swells in pauses, and mutes on countdowns. Foley stays at or below `-20.0 dBFS` peak (prefer soft `paper`, `tick`, `pop`, `pencil`, `stroke` — no loud cartoon whooshes). Final programme hits `-15.5` to `-12.5 LUFS` with true peak `<= -1.0 dBTP`.
9. **Verify blueprint vs video cold, then approve.** Run a `draft` render first, extract beat start/mid/end frames (`scripts/beat-frames.sh`), read the blueprint again cold beside the frames/contact sheets, fix weaker beats, write `reports/<slug>/BLUEPRINT_REPORT.md`, record `approvals.<format>` + `docs_read` in `STATE.json`, append to `lessons/HISTORY.json`, and only then run `final` (1080p).
10. **Keep docs accurate in the same commit.** Whenever you add a new animation, generator, voice rule, or quality gate, update the matching doc (`LIBRARY.md`, `VOICES.md`, `VIDEO_CRAFT_GUIDE.md`, `BLUEPRINT_GUIDE.md`, `QUALITY_GATE.md`) in the same commit.

---

## Standard Workflow Order

1. Read the **7** docs above (including `docs/BLUEPRINT_GUIDE.md`) and record `docs_read` hashes in `lessons/<slug>/STATE.json`.
2. Save `SCRIPT.md` (and `SCRIPT.teaser.md` if requested) with `## Concept:` and `### Step:` markers.
3. Choose `voice` (`adrian` or `sarah`) and write `voice_choice_reason`.
4. **Expressive Blueprint FIRST:** Write `BLUEPRINT.md` + `blueprint.json` (and `BLUEPRINT.teaser.md` + `blueprint.teaser.json` if teaser) with the Imagination Rule. Validate with `node scripts/blueprint-gate.mjs <slug> <format> --stage=plan`, **then commit and push** before creating `lesson.json`.
5. Build `lesson.json` (`blueprintVersion: 1`, `syncVersion: 3`, `ttsModel: "s3-pro-free"`, `theme: "light"`) matching every beat — tag `beatIds` / `beatId`, prototype hard beats first, never silently downgrade, log any rare impossible substitution in `deviations.json`. Update beat statuses to `built`/`substituted`.
6. Run local checks: `npm test && node scripts/validate.mjs && node scripts/visual-review.mjs <slug> && node scripts/docs-gate.mjs <slug> && node scripts/blueprint-gate.mjs <slug> <format> --stage=build`.
7. Render `draft` on CI, inspect beat frames (`scripts/beat-frames.sh`), contact sheets, and motion/sync/mix/blur reports. Perform the cold second-look comparison vs blueprint and fix weaker beats.
8. Write `reports/<slug>/BLUEPRINT_REPORT.md`, update verified beat statuses, record `approvals.<format>` with current `lesson.json` SHA-256 and `docs_read` hashes, append slug to `lessons/HISTORY.json`.
9. Pass `node scripts/blueprint-gate.mjs <slug> <format> --stage=final` and render `final` (1080p) under a unique release tag (never overwrite an existing tag).
