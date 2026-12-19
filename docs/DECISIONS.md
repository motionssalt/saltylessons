# Decisions Log (`docs/DECISIONS.md`)

Append-only record of major product and engineering decisions for SaltyLessons.

## 2026-12-19 — Fix Round 8: Reject Round 7 Style, Keep Music Fix

- **Round 7 style experiment rejected (D2–D7 undone):** Victor decided that SaltyLessons is educational content and should not be flashy. The DNYX-inspired UI-motion style, limits audit (`docs/LIMITS_AUDIT.md`), dynamic backgrounds and dim-and-glow focus moments, pale palette (`docs/PALETTE.md`), 42 recipe components (`engine/dnyx-recipes.jsx`), and showcase reel guidance were undone back to the Round 6 baseline (`0f75c36`).
- **`research/dnyx/` kept only as an inert reference:** Do not delete the folder, and do not use it as a style source in engine code, docs, gates, or the site prompt.
- **Round 7 music fix kept (D1):** The single continuous offline music bed (`scripts/mixer.py`, `scripts/audio-assets.py`, `public/music/*.mp3`), automated audio-continuity gate (`scripts/check-audio-continuity.py`, `tests/audio-continuity.test.mjs`), `docs/AUDIO_ARCHITECTURE.md`, and `reports/audio-bug/` remain intact and mandatory.
- **Public repo secret scan kept (D8):** `reports/SECRET_SCAN.md` remains intact.
- **Round 7 proof lessons & post-Round-7 math course archived as rejected style:** Releases and folders for `standing-wave-nodes`, `rule-of-thirds-tension`, and `math-course-level-1-foundations` through `math-course-level-6-advanced` stay intact for history (never delete Releases or rewrite git history), but are explicitly marked as produced under the rejected Round 7 style and are **not reference material** for new lessons.
- **Exact baseline `engine/board.jsx`:** Restored `engine/board.jsx` to exact `0f75c36` (including removing the post-Round-7 `shouldSwapSlot` peer cross-fade) so the E4 revert proof re-render matches its Round 6 baseline cleanly.
- **Non-style bugfixes preserved:** Kept `scripts/voice.py` truncated-take cache eviction/retry (`975e4bf`), `scripts/align.py` metric/acronym/decimal expansions + `tests/test_align.py`, `.github/workflows/render.yml` failure debug log upload, `scripts/blueprint-gate.mjs` teaser commit-order fix (`6ba4391`) + test, and `engine/scene3d.jsx` default 3D vector decomposition fallback (with Round 6 baseline theme colors).
- **Teaching-first guardrail & regression check:** Added **"This is educational content"** to `docs/START_HERE.md`, `docs/VIDEO_CRAFT_GUIDE.md`, and `docs/BLUEPRINT_GUIDE.md`, and added `scripts/round7-guard.mjs` (wired into `scripts/validate.mjs`) to block reintroduction of removed Round 7 components or rejected docs without adding any new motion limits beyond earlier rounds' rules.
