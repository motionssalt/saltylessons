# SaltyLessons Video Craft Guide

> For new v2 lessons, follow the Round 6 chunk workflow in [`ROUND_6_CHUNKS.md`](ROUND_6_CHUNKS.md); the existing expressive blueprint and teaching safeguards still apply.

Consolidated craft standards with exact numbers, presets, and source attributions.

**Rule precedence when sources conflict:**
- **Imagination & ambition before implementation:** Expressive Blueprint (`docs/BLUEPRINT_GUIDE.md`) wins — never lower a beat for build effort.
- **Sync, length, readability, clutter, and light theme:** Appendix A (`research/margin/MARGIN_RESEARCH.md`) wins.
- **Bounce, kinetic typography, parallax, and scene-to-scene momentum:** Victor's Fix Round 4 brief (`docs/FIX_ROUND_4.md`) wins over Appendix A's calm/minimalist style.
- **Signature voices & rendering pipeline:** `voices/VOICES.json` and `scripts/render.mjs` win.

---


## This is educational content

- **The audience is learning.** Motion exists to make the idea clearer: to show a change, enact what the narration says (a real zoom when it says "zoom in"), direct attention, or add a little life.
- **Expressive means purposeful and well made**, with real depth and polish, not flashy. No effects for their own sake: no heavy glitch or colour-split, no dark dim-and-glow takeovers, no constant background animation, no dense motion competing with working text.
- **The background stays a steady, clean canvas.** Working text and equations stay steady and readable.
- **Everything is judged by one question:** does this help the viewer understand or stay with the lesson?
- **Earlier rules stand:** sync, length, readability, and no-continuation-transitions remain mandatory.

## 1. Script, Length & Pacing *(Source: Appendix A §Q9, `scripts/script-gate.mjs`)*

- **Baseline teaching pace:** `120–145 WPM` (hard gate: `95–165 WPM`, `tempo <= 1.05`).
- **Expected duration formula:** `T_expected = (words / 135) * 60 + 1.5 * steps + 2 * concepts`.
- **Allowed duration window:** `0.85 × T_expected` to `1.35 × T_expected`.
- **Minimums:**
  - Each `## Concept:` section (scenes sharing the same `concept` id): `>= 30 s`.
  - Each `### Step:` worked step (`step: true`): `>= 10 s`.
  - Teaser (`1080×1920`): `60–120 s` (typically `130–200` words).
- **Verbatim integrity:** Every spoken word in `SCRIPT.md` (and `SCRIPT.teaser.md`) must appear in `beat.text` word-for-word. Never compress a long script.
- **Spell out numerals in narration** (e.g., `"two x"`, `"minus three"`) so Fish Audio and `faster-whisper` align cleanly.

---

## 2. Word-Bound Audio-Visual Sync *(Source: Appendix A §Q1, `scripts/sync-check.mjs`)*

- Every lesson uses `syncVersion: 3`. Hand-typed `start` seconds are rejected.
- `scripts/align.py` aligns known script words against the measured Fish Audio waveform using `faster-whisper`. Final renders **reject `estimate` alignment**.
- **Cue rules (`cue: { word, nth?, rule? }`):**
  | Rule | Target Offset | Gate Window | When to Use |
  | --- | --- | --- | --- |
  | `noun` | `-200 ms` | `[-350, 0] ms` | Nouns, labels, new targets, opening diagrams |
  | `count` | `-50 ms` | `[-100, +100] ms` | Numbers, steps, cancellations, synchronized flips |
  | `punch` | `+150 ms` | `[0, +300] ms` | Reveals, punchlines, `"no."`, reactions, impacts |
- **Scene cuts:** Minimum **`400 ms`** silence across every scene boundary (`prePause` + `pause`), cutting only on sentence periods or natural breaths.

---

## 3. Kinetic Energy & Motion Personalities *(Source: Round 4 Brief, `iart-ai/motion-skills`, LottieFiles `motion-design-skill`, `engine/presets.mjs`)*

SaltyLessons blends **editorial clarity** for working equations with **energetic kinetic motion** for hooks, key terms, reveals, and transitions.

### Three-Layer Motion Stack
1. **Primary layer (`100%` energy):** One hero action at a time — kinetic term landing, curve drawing, 3D surface orbiting/slicing, balance tipping.
2. **Secondary layer (`30–50%` energy):** Lagged shadow/float (`secondaryLag()`, `50–120 ms` trail), highlight sweep bar under emphasized words, subtle echo trail on `CarryBridge`.
3. **Ambient layer (`10–20%` energy):** Continuous camera drift (`ambient().driftX` / `driftY`), 3-layer parallax background (far contour arcs at `0.14×`, mid dot grid at `0.38×`, foreground stage at `1.0×`).

### Motion Personalities & Easing Curves
| Personality | Easing / Spring | Overshoot | Used For |
| --- | --- | --- | --- |
| **Editorial** (`steady: true`) | `cubic-bezier(0.16, 1, 0.3, 1)` (`0.38–0.50 s`) | `0%` | Working equations, multi-line proofs, definitions being copied/read |
| **Tactile** | `spring` (stiffness `300`, damping `28`) | `<= 3%` | Pointers, arrows, circles, underlines, structural guides |
| **Expressive** (`pop`, `kinetic`, `impact`) | `easeOutBack (0.34, 1.56, 0.64, 1)` / damped bounce | `8–15%` | Kinetic keywords, badges, cards, answer reveals, `swap` arcs, story props |

### Directional Easing Rule *(LottieFiles & iart-ai)*
- **Enter:** decelerate (`ease-out`) — `0.30–0.50 s` (longer than exit).
- **Exit:** accelerate (`ease-in`) — `65–75%` of entrance duration.
- **Move on screen:** smooth (`ease-in-out`) — `0.40–0.70 s` with slight arc (`10–28 px` perpendicular lift).
- **Never linear** for spatial motion (linear only for progress bars, timers, slow continuous rotation).

### Kinetic Typography (`engine/kinetic.jsx`)
Use `kind: "kinetic"` for **key terms, hooks, definitions, and punchlines** (not dense working equations):
- **5 styles:** `beatPop` (spring pop + tilt kick), `maskSlide` (vertical clip-wipe), `slam` (overshoot drop for reveals/warnings), `reveal` (crisp scale-rise), `wave` (energetic staggered bounce).
- **Word alignment:** `resolveKineticWordTimes()` binds each token to `scene.alignment.words` so every word lands on its spoken beat.
- **Emphasis sweeps:** Pass `emphasis: ["keyword"]` to highlight spoken keywords in terracotta (`#E75E2E`) or `accentColor` with an animated sweep bar.
- **Phone floor:** Auto-clamped to **`>= 42 px`** at 1080p.

### Momentum Between Scenes *(Round 4 K2)*
- **Carry objects (`carryId`):** Matching `carryId` across adjacent scenes launches `CarryBridge` with `-28 px` arc lift, `1.055` travel scale, and soft echo trail.
- **Transitions:** `matchCut` (zoom-matched handoff), `zoomThrough` (push into next scale), `slideLeft` (directional wipe), `wipe` (crisp sweep). Prefer `matchCut` or `zoomThrough` when the idea flows directly from the previous scene.

### Limits & Energy Balance
- **Simultaneous clutter:** `<= 6` groups per frame (prefer `2–5`, `> 50%` open cream whitespace).
- **Static holds:** No screen stillness longer than **`4.5 s`**; target meaningful updates every **`1.8–3.5 s`**.
- **Impact shakes:** `4–8 px` decaying over `200–300 ms`, rate-limited to **at most 1 per 20 s** by `scripts/motion-plan.mjs`.
- **1/3 rules *(LottieFiles)*:** Keep `< 1/3` of elements actively moving simultaneously; break travels `> 1/3` of the viewport with an intermediate keyframe or arc.
- **Motion energy report:** Every render writes `out/<slug>-<format>-motion-report.json` tracking `energyScore`, `eventsPer10s`, `longestStillnessSec`, `kineticWords`, `emphasisWords`, `hasCarryIn/Out`, and `hasParallax`.

---

## 4. Camera & 3D (`engine/board.jsx`, `engine/scene3d.jsx`) *(Source: Appendix A §Q2, Round 3)*

- **Camera modes:** `static`, `followActive`, `pushIn`, `pan`, `pullBack`, `zoomFocus`.
- Keep working equations steady (use `zoomFocus.toZoom <= 1.05`, `focusX ~ 0.44` when a right-column equation sits beside a zooming `graph2`).
- Use `graph2` zoom keys (`1×` to `100×+`) for dramatic zoom-through-scales (the curve resamples smoothly at every frame).
- **3D (`scene3d`):** Three.js rendered via `swangle` on CI (`concurrency: 2`). Shapes: `cube`, `sphere`, `cylinder`, `cone`, `torus`, `prism`, `paraboloid`, `saddle`, `hill`, `sinewave`, `plane`, `vectors`. Animate `orbitDeg`, `elevDeg`, `spinDeg`, `camDist`, `cut`, `xProbe`, `yProbe`, `reveal` with `keys`. Keep projected labels clamped inside frame bounds.

---

## 5. Theme, Color & Phone Legibility *(Source: Appendix A §Q6, `engine/theme.mjs`)*

- **Theme:** `"light"` default.
  - Paper background: `#FAF7F2`
  - Dot grid: `#E2DFD7`
  - Charcoal ink: `#1A1A1A`
  - Muted history/metadata: `#7A7873`
  - Active focus / delta / terracotta accent: `#E75E2E`
  - Answer / resolution / cobalt accent: `#2E50E9`
  - Mistake / warning rose: `#C62845`
- **No pure `#FFFFFF` backgrounds, no `#000000` ink, no dark board default.**
- **No `KEEP THIS` / `recap` cards** or cramped tip/note boxes.
- **Phone floors at 1080p:**
  - Body text: `>= 26 px`
  - Labels (`data-role="label"`): `>= 36 px`
  - Kinetic text: `>= 42 px`
  - Equations / display math: `>= 64 px`
  - Diagram / graph strokes: `>= 3 px`
  - Safe margins: **`8%` sides** (`128 px` landscape, `88 px` vertical); **bottom `18%` clear** for phone player controls.
- **Automated phone blur check:** `scripts/blur-check.py` samples frames downscaled to ~400 px width to verify legibility on a phone screen.

---

## 6. Fresh Visuals & Enactment *(Source: Appendix A §Q4, `scripts/freshness-check.mjs`, `scripts/immersion-check.mjs`)*

- Share the **system** (cream paper, typography, color roles, chapter tags).
- Build the **metaphor** fresh every lesson. Never copy the central metaphor of the prior 5 lessons in `lessons/HISTORY.json` without an explicit `reuse_reason`.
- Every `concept` scene declares `metaphor: { id, why_this_visual }`.
- Every action declares `enacts` (one concrete sentence describing what visibly changes/moves). If narration claims zoom, 3D, slicing, rotation, or motion, a matching animated mechanism must actually run.

---

## 7. Signature Voices, Music & Foley *(Source: `voices/VOICES.json`, `docs/VOICES.md`, `scripts/mixer.py`)*

- **Voices (Fish Audio `s3-pro-free` ONLY — no other voices):**
  - **`adrian`** (male, `bf322df2096a46f18c579d0baa36f41d`, speed `0.90`, `130 WPM`, median `114 Hz`, pause `0.98 s`). Calm, grounded explanations, proofs, physics, senior secondary / college.
  - **`sarah`** (female, `933563129e564b19a115bedd57b7406a`, speed `0.86`, `133 WPM`, median `196 Hz`, pause `0.92 s`). Bright, curious tone, English, storytelling, primary / junior secondary, punchy teasers and hooks.
  - Always record `voice_choice_reason` (`>= 20` chars). Long and teaser share the same voice.
  - Gemini TTS is fallback only; never use robotic fallback TTS.
- **Music beds (`public/music/`):** `{calm,curious,tense,resolve}-{0,1}.mp3`.
  - Measured level: **`-27` to `-20 dB`** vs voice (ducks `-3 dB` under speech, swells `+3 dB` in pauses, dips on reveals/mistakes, mutes on `countdown` and `musicMute: true`).
- **Tactile foley (`public/sfx/`):** `write`, `stroke`, `pencil`, `pop`, `paper`, `tick`, `thud`, `chime`, `hit`, `correct`, `wrong`.
  - Peak limited to **`-20.5 dBFS`** (gate fails above **`-20.0 dBFS`**). Prefer soft `paper` slides over loud whooshes.
- **Master loudness:**
  - Voice stem: `-14 ± 1 LUFS` mono, high-passed at `80 Hz`.
  - Final muxed programme: **`-15.5` to `-12.5 LUFS`**, true peak **`<= -1.0 dBTP`**.

## Transitions mark real scene changes only (round 6)

A viewer reads a transition as "we are somewhere new now". When the same diagram stays on screen and the narration simply moves to the next sentence, the next beat continues with no transition: the camera drifts or eases on, an element animates, or a new element is added. Reserve named transitions for genuine scene changes (new topic, new canvas, different setting) and choose each for the idea it carries (see `docs/TRANSITIONS.md`). A lesson full of transitions is a wrongly marked blueprint, not a richer one.

## Continuous Music Bed (Kept From Round 7 / D1)

- **Audio (`docs/AUDIO_ARCHITECTURE.md`):** every video has exactly one continuous offline music bed assembled by `scripts/mixer.py` (never owned by a scene). Tension/countdown dips gently (`-6 dB` max), `punch`/`mistake` dips `-4.5 dB`, `reveal` dips `-3.0 dB` — zero unplanned hard silences. Verified automatically by `scripts/check-audio-continuity.py`.
