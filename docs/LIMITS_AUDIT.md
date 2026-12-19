# Limits Audit — Fix Round 7 (D2)

Default stance from Round 7 onward: **anything can happen.**
Motion, cameras, backgrounds, layered objects, glow, blur, shake, grain, color shifts, and transitions are free to serve the idea. Rules are kept **only** when they protect the teaching, audio continuity, or phone readability of active working text.

## Complete Audit Table

| # | Rule / Constant / Code Path | Source | Old Behaviour | Decision | Why / New Behaviour |
|---:|---|---|---|---|---|
| 1 | `SHAKE.minGapSec = 20` & `limitImpacts()` | `engine/presets.mjs`, `scripts/motion-plan.mjs` | Silently dropped shake (`noShake = true`) on any impact closer than 20 s | **relax** | Default `minGapSec` set to `0` so planned impacts always fire; callers can still pass explicit `minGapSec` if desired. |
| 2 | `if (groups > 6) errors.push(...)` | `scripts/motion-plan.mjs`, `engine/theme.mjs` (`FLOORS.maxGroups`) | Hard-failed any scene with > 6 elements | **remove** | DNYX-style card fans, mosaics, node grids, and dense result walls legitimately exceed 6 groups. Demoted to advisory warning (`report.warnings`). |
| 3 | `FLOORS.minWhitespace = 0.45` | `engine/theme.mjs` | Implied hard cap against dense fields | **remove** | Dense result fields are a core contrast pattern (plain hero ↔ busy field). Removed as a floor; retained as an optional guideline in prose only. |
| 4 | `cadenceCheck` hold `> 4.5 s` hard error | `scripts/motion-plan.mjs` | Blocked renders with deliberate long holds | **relax** | Demoted to advisory warning. Quiet dark-stage holds and dramatic pauses are valid choreography. |
| 5 | Camera variety quota (`>= 3` moves, `<= 65%` share) | `scripts/blueprint-gate.mjs` | Hard-failed blueprints with cohesive camera grammar | **relax** | Demoted to advisory warnings. Cohesive repetition (e.g. repeated spotlight pushes) must never be blocked. |
| 6 | Motion variety quota (`>= 3` techniques) | `scripts/blueprint-gate.mjs` | Hard-failed blueprints | **relax** | Demoted to advisory warning. Let the concept drive technique choice. |
| 7 | Emotion variety quota (`>= 2`) | `scripts/blueprint-gate.mjs` | Hard-failed short/focused lessons | **relax** | Demoted to advisory warning. |
| 8 | Sibling bounding-box overlap `> 28%` hard error | `scripts/visual-review.mjs` | Blocked stacked cards, drawers, hover-isolate, radial convergence, focus spotlights | **relax** | Demoted to advisory warning (honors `allowOverlap: true`). Overlapping layers are core to physical-UI motion. |
| 9 | Locked / near-static camera rules | Margin research / `docs/VIDEO_CRAFT_GUIDE.md` | Discouraged active camera moves, push-ins, whip-pans, dolly-zoom | **remove** | Active camera moves direct attention (`spotlightPush`, `whipPan`, `rackFocus`, `dollyZoom`, `punchIn`, `handheld`, orbit). Only working text while being read stays crisp. |
| 10 | "No bounce" / calm-canvas default | Margin research / `docs/VIDEO_CRAFT_GUIDE.md`, `engine/motion.mjs` | Defaulted non-text objects to gentle `editorial` 12 px rise with zero bounce | **relax** | Working text/equations stay steady while being read; everything else may bounce, spring, overshoot, squash, stretch, pop, or whip. |
| 11 | "One primary region moves at a time" | `docs/START_HERE.md` / `docs/VIDEO_CRAFT_GUIDE.md` | Treated as a prohibition on simultaneous motion | **relax** | Guideline for readability of dense teaching steps only — backgrounds, parallax, ambient particles, and secondary cards move freely simultaneously. |
| 12 | Bans on shake, glow, blur, glitch, grain, RGB fringe | Round 3–5 prose | Discouraged or banned emissive glow, grain, chromatic punctuation, motion blur | **remove** | Allowed everywhere as punctuation (luminous glow on dark focus moments, subtle 2–5% grain, brief 1–3 f RGB fringe, speed-gated motion blur). Working text stays crisp while read. |
| 13 | Fixed warm cream `#FAF7F2` canvas rule | `engine/theme.mjs`, `docs/START_HERE.md` | Required warm milky cream on every scene | **relax** | Replaced default with DNYX clean pale base (see `docs/PALETTE.md`), and explicitly made a **default, not a cage**: dark focus scenes, colour floods, split light/dark, and per-lesson accents are encouraged. |
| 14 | Static background assumption | Round 3–6 engine | Single flat background color per video | **remove** | Replaced with dynamic animated `BackgroundSystem` (D3) that changes per beat, chunk, or scene. |
| 15 | Entrance/exit variety quota (`>= 6` forced per element type) | `docs/MOTION_LANGUAGE.md` | Implied lessons must hit quotas | **relax** | Catalogue offers 6+ entrances/exits + 30+ DNYX recipes as *palette*, never a quota forcing unnatural choices. |
| 16 | "No loud cartoon whooshes" / SFX cap prose | `docs/START_HERE.md` / `docs/VIDEO_CRAFT_GUIDE.md` | Discouraged crisp UI clicks/whooshes/rises | **relax** | Subtle tactile foley remains great; impact risers, crisp clicks, chimes, and restrained whooshes are welcome on focus moments and fast moves. Only peak ceiling `<= -20.0 dBFS` remains for voice clarity. |
| 17 | `musicMute: true` / `-40 dB` hard dips | `scripts/mixer.py` | Cut ambient bed to dead silence during scenes/countdowns | **remove** | Root cause of D1 music dropout bug! Replaced with gentle dips (`-6 dB` max) and explicit `music.plannedSilences` only. |
| 18 | Word-level audio/visual sync (`syncVersion: 3`) | `scripts/sync-check.mjs` | Actions cue off spoken words | **keep** | Core teaching quality safeguard. |
| 19 | Full-length script gate (`0.85–1.35×`, concept/step mins) | `scripts/script-gate.mjs` | Verbatim script carried at teachable pace | **keep** | Core teaching quality safeguard. |
| 20 | Working text/equations steady & readable on a phone | `scripts/legibility-check.mjs`, `scripts/blur-check.py` | `minText >= 26`, `minLabel >= 36`, `minEquation >= 64`, `minStroke >= 3`, contrast check, no shaking/blurring active working text | **keep** | Core teaching & accessibility safeguard. |
| 21 | Safe zones (`8%` side, `18%` bottom) for working text | `scripts/visual-review.mjs` | Keeps teaching copy clear of player UI | **keep** | Full-bleed backgrounds, light leaks, and ambient layers fill 100% of the canvas; only teaching copy avoids the bottom 18% chrome. |
| 22 | Music continuity gate | `scripts/check-audio-continuity.py`, `tests/audio-continuity.test.mjs` | Fails unplanned dropouts, restarts, clicks, or `<Audio>` inside scenes | **keep** | Prevents D1 regressions permanently. |
| 23 | Two signature voices (`adrian`, `sarah`) | `scripts/voice-gate.mjs`, `voices/VOICES.json` | Consistent brand voice across formats | **keep** | Explicitly out of scope to change. |
| 24 | Fresh visual metaphors (`lessons/HISTORY.json`) | `scripts/freshness-check.mjs` | Differs from prior 5 lessons | **keep** | Ensures bespoke visuals per lesson. |
| 25 | No `KEEP THIS` / `recap` cards | `scripts/validate.mjs`, `scripts/legibility-check.mjs` | Removed template recap cards | **keep** | Keeps endings sharp and modern (DNYX closing card instead). |
| 26 | Transitions only mark real scene changes | `docs/TRANSITIONS.md`, `scripts/blueprint-gate.mjs` | `continuation` = no transition; `scene_change` = named transition | **keep** | Prevents noisy fake cuts while allowing bold transitions on real scene changes. |

## Summary
- **Removed (hard caps eliminated):** 6 (`maxGroups`, `minWhitespace`, locked camera ban, glow/blur/glitch/grain ban, static background, `musicMute` hard-cut).
- **Relaxed (to non-blocking warnings / defaults):** 10 (`SHAKE.minGapSec`, `cadenceCheck`, camera/motion/emotion variety quotas, sibling overlap `> 28%`, "no bounce" default, "one region at a time", warm cream fixed palette, variety quotas, SFX style prose).
- **Kept (teaching & continuity safeguards):** 9 (sync, full-length script, phone legibility of working text, copy safe-zone, music continuity, signature voices, fresh metaphors, no recap cards, scene-change-only transitions).
