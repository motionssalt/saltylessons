# Expressive Blueprint Guide — SaltyLessons Fix Round 5

> **THE IMAGINATION RULE (copy into every `BLUEPRINT.md` and `BLUEPRINT.teaser.md` header):**
> Write the best, most beautiful, most expressive version of every beat with **no regard for difficulty**. Do NOT consider how hard it is to build, how long it will take, or what the framework makes easy. Do NOT self-censor, do NOT simplify, and do NOT write "keep simple", "static for now", or "easy version". If you notice yourself writing the easy option, stop and write the ambitious one. Ambition must still serve teaching clarity: working text and equations stay steady and readable, and all length, sync, phone-floor, and clutter rules from earlier rounds apply to the blueprint.

---

## Why This Stage Exists

Earlier rounds proved that planning and building in the same breath creates an invisible ceiling: while thinking about code effort, agents quietly replace soaring camera dives, expressive physics, and bespoke 3D scenes with flat boxes and static slides.

Fix Round 5 splits imagination from implementation into **three hard-gated stages**:

1. **Expressive Blueprint stage (BEFORE any scene code, audio, or render):**
   After `SCRIPT.md` is final, author `lessons/<slug>/BLUEPRINT.md` + `lessons/<slug>/blueprint.json` (and `BLUEPRINT.teaser.md` + `blueprint.teaser.json` if building a vertical teaser). **Commit and push the blueprint to git BEFORE committing `lesson.json`.** The gate verifies topological git commit order.
2. **"No excuses" build stage:**
   Build *exactly* what the blueprint describes. Complexity ratings (`low`, `medium`, `high`, `extreme`) help you build the hardest beats first — they are **never** an excuse to cut or simplify a beat.
3. **Blueprint-versus-video verification gate:**
   Extract start/mid/end beat frames (`scripts/beat-frames.sh`), read the blueprint again **cold** beside the frames, fix weaker beats, log any truly impossible substitution in `deviations.json`, write `reports/<slug>/BLUEPRINT_REPORT.md`, and pass `scripts/blueprint-gate.mjs` before rendering the final 1080p MP4.

---

## Required Files

- `lessons/<slug>/BLUEPRINT.md` — human-readable director's breakdown starting with the **Imagination Rule** header.
- `lessons/<slug>/blueprint.json` — machine-readable beat array validated by `lessons/blueprint.schema.json`.
- *(When `teaser: true`)* `lessons/<slug>/BLUEPRINT.teaser.md` + `lessons/<slug>/blueprint.teaser.json` (`format: "teaser"`, `aspect: "1080x1920"`, `verticalLayout` notes, its own beat IDs `T001`, `T002`, ...).
- *(Only if a beat is genuinely impossible)* `lessons/<slug>/deviations.json` — logged serious attempts + `docs/FINDINGS.md` reference.
- `reports/<slug>/beats/<format>/<beatId>-{start,mid,end}.jpg` — frame grabs for cold review.
- `reports/<slug>/BLUEPRINT_REPORT.md` — planned/built/verified/substituted counts, one line per deviation, Round 4 motion-energy summary, and honest second-look cold review.

---

## Beat Template (`B001`, `B002`, ... / Teaser `T001`, `T002`, ...)

Every sentence or teaching idea is one beat with **all** of these fields:

| Field | What to specify |
| --- | --- |
| `id` | Unique sequential ID (`B001`, `B002`, ... or `T001`, `T002`, ... for teaser). |
| `concept` | Matching concept id from `SCRIPT.md`. Every concept needs **at least one** `signatureMoment: true` beat with a strong `wowFactor`. |
| `narration` | Exact spoken line(s) for this beat. |
| `emotion` / `energy` | `curious`, `building`, `surprising`, `calm`, `triumphant`, `playful`, `tense`, or `reflective`; energy `low` / `medium` / `high` / `peak`. |
| `visuals` | `description`, `drawOrder` (exact reveal sequence), `palette` (ink/terracotta/cobalt/rose on `#FAF7F2` cream), `sizes` (honoring phone floors). |
| `camera` | `moves` (`push`, `pull`, `pan`, `tilt`, `orbit`, `rackFocus`, `zoom`, `follow`, `whipPan`, `static`), `when`, and `why`. If narration says "zoom in", the camera **really zooms in**. |
| `motion` | `techniques` (`editorial`, `bounce`, `overshoot`, `snap`, `stagger`, `kineticType`, `parallax`, `secondaryMotion`, `squashStretch`, `impactShake`, `arcCarry`, `morph`, `drawLive`, `particleBurst`) and `feel`. |
| `threeD` | `null` OR `{ object, material, action, angle, why3dBeats2d }`. Required whenever 3D spatial geometry helps intuition. |
| `transitions` | `in` and `out`, each with `type` and `motivation` (why the cut moves that way). |
| `sound` | `sfx` list (`cue`, `word`, `moment`) and `music` dynamic (swell, duck, drop, mute). |
| `sync` | Exact word-trigger list: `{ word, rule: "noun" | "count" | "punch", visual }`. |
| `wowFactor` | Single most striking visual idea of the beat. |
| `complexity` | `low`, `medium`, `high`, or `extreme` — planning only (build hard beats first), **never** used to cut anything. |
| `status` | Starts as `planned`; updated to `built`, `verified`, or `substituted` (with `deviationRef` pointing into `deviations.json`). |

---

## Fully Worked Sample Blueprint (Ambitious Short Lesson)

**Sample topic:** *Why the sum of odd numbers is always a perfect square* (3D + kinetic + tactile geometry).  
**Imagination Rule:** Write the best, most beautiful, most expressive version of every beat with no regard for difficulty. Do NOT consider how hard it is to build or what the framework makes easy.

### B001 · Hook — "Add the odd numbers and watch a surprise lock into place."
- **Concept:** `odd_squares` · **Signature moment:** no · **Complexity:** `medium` · **Emotion:** `curious` (`medium`)
- **Visuals:** Clean cream paper (`#FAF7F2`). Charcoal ink `#1A1A1A` writes `1 + 3 + 5 + 7 = ?` large (`>= 72 px`). One terracotta tile (`#E75E2E`) drops from above and lands with a soft dust ring at center-left; a glowing question mark breathes beside it.
  - Draw order: (1) headline kinetic sweep, (2) single `1` square drop, (3) `3` L-shell hovering ghost, (4) `?` pulse.
  - Palette: cream paper `#FAF7F2`, charcoal `#1A1A1A`, terracotta `#E75E2E`, cobalt `#2E50E9`.
- **Camera:** `push` slowly (`1.00 -> 1.07`) right as `"surprise"` lands, locking attention onto the growing corner.
- **Motion:** `kineticType` (`beatPop`), `bounce` (11% overshoot), `squashStretch` on tile landing, `parallax` dot-grid drift. Feel: weighted wooden letterpress block dropping onto thick rag paper.
- **3D:** none yet (saved for the spatial turn in B003 so 3D earns its reveal).
- **Transitions:** In: `fadePaper` (fresh sheet). Out: `arcCarry` (the terracotta `1` tile stays anchored and slides left to become the corner of the growing square).
- **Sound:** Soft `pop` on `"odd"`, warm wooden `thud` when tile lands; curious ambient music enters at `-24 dB`.
- **Sync:** `odd` (`noun`, `-200 ms`) -> kinetic highlight; `surprise` (`punch`, `+150 ms`) -> `?` elastic pop + push-in.
- **Wow factor:** The first lone square casts a crisp offset shadow like a physical tile on a drafting table before the pattern even starts.

### B002 · Wrapping L-Shells — "Three wraps around one to make a two-by-two square."
- **Concept:** `odd_squares` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `building` (`high`)
- **Visuals:** Three cobalt tiles (`#2E50E9`) assemble in an L-shape around the terracotta `1` square, forming a crisp `2 × 2` square with thin hairline grout lines and corner ticks showing `2` across and `2` down (`>= 38 px` labels). Equation `1 + 3 = 4 = 2²` stays steady at right (`>= 68 px`).
  - Draw order: (1) L-bracket guide snaps around corner, (2) 3 cobalt tiles fly in along curved arcs in tight stagger, (3) outer border flashes crisp ink, (4) dimension ticks draw out, (5) steady equation writes.
- **Camera:** `zoom` subtly out (`1.07 -> 1.00`) as the border expands, then `follow` slightly right as the equation completes.
- **Motion:** `arcCarry` (perpendicular `-28 px` lift), `stagger` (`90 ms` between tiles), `snap` when the outer border clicks shut, `secondaryMotion` faint echo trail behind each flying tile, `editorial` steady equation. Feel: magnetic puzzle pieces snapping cleanly into a brass frame.
- **3D:** none (flat tile geometry reads cleanest here).
- **Transitions:** In: `arcCarry` from B001's corner tile. Out: `matchCut` pushing through the `2 × 2` corner into a tilted 3D slab view.
- **Sound:** Three ascending muted `tick` notes as each cobalt tile locks; crisp `paper` slide on dimension ticks; music swells `+2 dB` on the completed square.
- **Sync:** `Three` (`count`, `-50 ms`) -> tiles launch; `wraps` (`noun`, `-200 ms`) -> L-bracket sweeps; `two-by-two` (`punch`, `+150 ms`) -> border snap + `4 = 2²`.
- **Wow factor:** Each new odd number physically snaps on like a magnetic carpenter's square, turning arithmetic into a rhythmic click you can feel.

### B003 · 3D Perspective Reveal — "Stack the shells in space and see why every step adds two more."
- **Concept:** `odd_squares` · **Signature moment:** **yes** · **Complexity:** `extreme` · **Emotion:** `surprising` (`peak`)
- **Visuals:** The flat `2 × 2` grid tilts back in 3D space as raised matte blocks on a cream studio plane, and a `5`-block terracotta shell and `7`-block cobalt shell rise smoothly around its outer edge, extruded with subtle depth shading so the two extra corner-flanking edges glow distinctly.
  - Draw order: (1) plane tilts from top-down (`85°`) to three-quarter orbit (`32°`), (2) `5`-shell extrudes upward layer by layer, (3) corner cap pops last, (4) `7`-shell locks on with crisp shadow.
- **Camera:** `orbit` (`-25° -> +28°`) and gentle `tilt` (`60° -> 32°`) during `"in space"`, then `pull` slightly back so the full `4 × 4` raised relief sits majestically inside safe margins.
- **Motion:** `morph` (2D grid -> extruded 3D relief), `bounce` (cap block drops last), `parallax` studio grid underneath, `impactShake` (subtle `5 px / 220 ms` only on the final `4 × 4` lock). Feel: architectural scale model assembling under warm gallery lighting.
- **3D:** `{ object: "Stepped odd-shell prism tower (1, 3, 5, 7)", material: "Matte ceramic cream/terracotta/cobalt blocks with soft directional light", action: "Tilts from overhead plan view into 3/4 orbit as concentric L-shells extrude upward and lock into a 4×4 square", angle: "From 85 deg overhead to 32 deg 3/4 elevation", why3dBeats2d: "Height separates each odd shell layer physically so learners immediately see each shell is an independent L-shaped piece adding +2 over the previous one." }`
- **Transitions:** In: `zoomThrough` / `matchCut` tilting the flat B002 grid into 3D space. Out: `pan` smoothly back to front-facing flat ink proof.
- **Sound:** Soft rising `stroke` during extrusion, crisp `chime` at the exact instant the 4×4 shell closes, subtle music bloom (`resolve` harmonic lift).
- **Sync:** `space` (`noun`, `-200 ms`) -> camera tilt + orbit begins; `five` / `seven` (`count`, `-50 ms`) -> shell rises; `two more` (`punch`, `+150 ms`) -> wing edges highlight terracotta.
- **Wow factor:** The camera glides from flat paper into a sunlit miniature architectural model where odd numbers literally *build* a square block by block.

---

## The "No Excuses" Build Rule

Once `BLUEPRINT.md` and `blueprint.json` are committed and pushed:

1. **Build hard beats first.** Use `complexity: "extreme"` and `"high"` to front-load risk while energy and time are high.
2. **Never silently downgrade.** Before changing *any* planned beat:
   - Read `reference/motion-skills/`, `docs/SKILLS_DIGEST.md`, and `docs/LIBRARY.md`.
   - Prototype the tricky visual or camera move in isolation.
   - Split the beat into smaller helper functions or reusable generators, and add helpers back to `engine/` and `docs/LIBRARY.md`.
3. **Only rare, genuinely impossible beats may be substituted.** Log exact commands, attempts, and errors in `docs/FINDINGS.md`, then add an entry to `lessons/<slug>/deviations.json`:
   - `beatId`, `blueprintSaid`, `builtInstead`, `whatWasTried` (at least **2 detailed attempts** for `extreme` beats), `whyItFailed`, `whySubstituteKeepsIntent`, `findingsRef`.
   - Budget: **at most 10% of beats** may be substituted. Exceeding 10% fails `scripts/blueprint-gate.mjs`.
4. **Track status honestly** in `blueprint.json`: `planned` → `built` → `verified` (or `substituted` with `deviationRef`). Never run the final 1080p render while any beat is still `planned`.
5. **Trace beats into `lesson.json`.** Tag scenes with `beatIds: ["B001", ...]` and actions with `beatId: "B001"` so the coverage gate verifies every planned camera move, 3D object, and SFX cue exists in the actual scene graph.
6. **Align `SCRIPT.md` markers with `lesson.json`.** `scripts/script-gate.mjs` checks that the count of **unique** `scene.concept` IDs matches `## Concept:` headers and `scene.step: true` matches `### Step:` headers (even if `blueprint.json` tags worked-step beats with a sub-concept name for per-concept signature checks).

---

## Blueprint-vs-Video Verification & Cold Second Look

1. Render a `draft` on CI (`scripts/beat-frames.sh` captures start, middle, and end frames for every beat into `out/beats-<format>/`).
2. Copy or save review grabs under `reports/<slug>/beats/<format>/`.
3. Read `BLUEPRINT.md` again **cold** while looking at the actual rendered beat frames and contact sheets.
4. For **every beat that looks weaker than described**, write it down and fix it before approving the final 1080p render.
5. Write `reports/<slug>/BLUEPRINT_REPORT.md` containing:
   - Beat totals: `planned`, `built`, `verified`, `substituted` (plus one line per substituted beat).
   - Round 4 motion-energy summary (`avgEnergyScore`, `longestStillnessSec`, `kineticWordsTotal`, per-scene highlights).
   - Second-look cold comparison table noting weaker beats found and fixes made (or honest remaining gaps).

## Round 6 — resumable source chunks (version 2)

For a new lesson, commit the final script and `blueprint/CHUNKS.json` before writing a chunk. For the teaser repeat the same process in `blueprint-teaser/` against `SCRIPT.teaser.md`. `CHUNKS.json` contains `blueprint` (the former top-level metadata with `version: 2` but without `beats`) and an ordered `chunks` array. Each row has `id: "chunk-01"`, `scriptSpan: { startLine: 1, endLine: 12 }` (1-based and inclusive), `emotionalArc`, `durationSec` (20–60), and `status: "pending"`. Aim for 8–25 beats where the script supports that cadence; keep natural teaching boundaries.

1. Push `in_progress`, then write one `chunk-NN.md` and `chunk-NN.json` pair. The JSON contains `{ id, beats, continuity }`. Use sequential beat IDs across the format; every source beat is `planned`. End the Markdown with a `### Continuity` section; the JSON continuity keys are `visualLanguage`, `motifs`, `palette`, `motionPalette`, `endFrame`, and `nextPickup`. Commit and push the pair as `written` on its own, before another chunk.
2. Reread the chunk cold. Fix plain beats, log specific changes in `docs/FINDINGS.md`, then run `node scripts/blueprint-chunks.mjs review <slug> <long|teaser> "review notes"`. Push the review. A fresh checkout runs `node scripts/blueprint-chunks.mjs resume <slug> <long|teaser>`; a `written` chunk goes to review, not back to drafting.
3. After all chunks pass review, read their rhythm together. Reopen and re-review any edited chunk. Run `node scripts/blueprint-chunks.mjs assemble <slug> <long|teaser>` and check the plan gate. Commit and push those outputs **before** `lesson.json`. Never edit them directly. The gate checks source and assembly hashes plus commit order, not the timestamp of a remote push.
4. Set `blueprintVersion: 2` in `lesson.json`. Store per-beat `built`, `verified`, or `substituted` status in the format's `BUILD.json`, e.g. `{ "B001": { "status": "verified" } }`; for substitution include `deviationRef`. The ledger cannot change narration or planned visuals.
