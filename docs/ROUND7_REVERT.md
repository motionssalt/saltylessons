# Round 7 Revert Map (`docs/ROUND7_REVERT.md`)

- **Baseline commit (last commit before Round 7):** `0f75c36` (`Finalize Round 6 BUILD_STATE.json and FINDINGS.md with verified closeout metrics`, 2026-12-19 10:59:05 UTC)
- **First Round 7 commit:** `86223e9` (`Start fix_round_7: add queue, redacted prompt, and findings log`, 2026-12-19 11:42:14 UTC)
- **Last Round 7 commit:** `b54f295` (`Fix Round 7 complete: record RT final continuity (0 dropouts), update BUILD_STATE.json and docs/FINDINGS.md`, 2026-12-19 13:22:04 UTC)
- **Post-Round-7 HEAD at Round 8 kickoff:** `b5310e2` (Complete Mathematics Course commits `3f14cbe..b5310e2` were added on top of Round 7 before Round 8 started.)
- **Policy:** Normal commits only (never rewrite git history, never delete GitHub Releases or their assets). Keep D1 (continuous single-bed music fix), D8 (public repo secret scan), and `research/dnyx/` as an inert reference. Undo D2–D7 cleanly, resolving mixed files hunk by hunk.

## Complete File-by-File Map (Round 7 `0f75c36..b54f295` + Post-Round-7 `b54f295..b5310e2`)

| File / Path | Round 7 Item | Decision | Merge / Revert Plan |
| --- | --- | --- | --- |
| `scripts/audio-assets.py` | D1 | **KEEP** | Do not touch. 48 kHz integer-bar seamless loops. |
| `scripts/mixer.py` | D1 | **KEEP** | Do not touch. Single continuous music bed + symmetric equal-power crossfades + stem output. |
| `scripts/check-audio-continuity.py` | D1 | **KEEP** | Do not touch. Automated continuity gate (dropouts, restarts, clicks). |
| `tests/audio-continuity.test.mjs` | D1 | **KEEP** | Do not touch. Asserts zero `<Audio>` tags in `engine/` and continuity rules. |
| `tests/test_mixer.py` | D1 | **KEEP** | Do not touch. |
| `public/music/*.mp3`, `public/music/manifest.json` | D1 | **KEEP** | Do not touch. Regenerated 48 kHz seamless beds (`556cbcf`). |
| `docs/AUDIO_ARCHITECTURE.md` | D1 | **KEEP** | Do not touch. |
| `reports/audio-bug/**` | D1 | **KEEP** | Do not touch. Forensic audio diagnosis & garden-path retest proof. |
| `.github/workflows/round-7-audio-fix.yml` | D1 | **KEEP** | Do not touch (historical audio fix workflow). |
| `reports/SECRET_SCAN.md` | D8 | **KEEP** | Do not touch. |
| `research/dnyx/**` | Ref | **KEEP (inert)** | Do not delete. Nothing in engine/docs/gate/site prompt may use it as a style source. |
| `scripts/voice.py` | D7 (bugfix `975e4bf`) | **KEEP** | Self-heal truncated Fish Audio takes by evicting bad cache WAV and retrying once on low alignment match. Unrelated to Round 7 motion style. |
| `scripts/align.py`, `tests/test_align.py` | Post-R7 (bugfix) | **KEEP** | Expand Whisper-split decimals, HCF/LCM, cm/cm2, keep lowercase `by`. Unrelated to Round 7 motion style. |
| `.github/workflows/render.yml` | Post-R7 (CI) | **KEEP** | Save debug logs on CI failure (`97671c2`). Unrelated to motion style. |
| `engine/scene3d.jsx` | Post-R7 (3D) | **UNDO color tint / KEEP default vectors** | Keep default 3D vector decomposition fallback when `shape=vectors` omits `a.vectors`; check/replace any Round 7 `#FF7038`/`#151517`/`#111114` hex fallback with baseline theme tokens. |
| `engine/backgrounds.jsx` | D3 | **UNDO** | Delete file (`git rm`). Dynamic backgrounds and dim-and-glow focus moments removed. |
| `engine/dnyx-recipes.jsx` | D5 | **UNDO** | Delete file (`git rm`). 42 DNYX recipe components removed. |
| `engine/round7-dnyx-showcase.jsx` | D5 | **UNDO** | Delete file (`git rm`). |
| `scripts/render-dnyx-showcase.mjs` | D5 | **UNDO** | Delete file (`git rm`). |
| `.github/workflows/round-7-showcase.yml` | D5 | **UNDO** | Delete file (`git rm`). |
| `tests/round7-dnyx.test.mjs` | D3/D4/D5 | **UNDO** | Delete file (`git rm`). |
| `engine/board.jsx` | D3 + D4 + D5 + Post-R7 | **UNDO (mixed)** | Restore baseline `0f75c36` plain steady light canvas, remove `DynamicBackground`, `FocusMomentOverlay`, `DnyxRecipe`, `computeFocusState`, `accentPreset`, `darkStage` auto-theme, hero glow filter, focus dim/scale. **Keep** `shouldSwapSlot` peer cross-fade from post-R7 `8a91352` (excluding `'recipe'` from `slotGroupFor`) as a readability safeguard? Actually wait: compare re-render output with baseline — let's keep `engine/board.jsx` strictly equivalent to `0f75c36` so baseline proof comparison matches 1:1 (record decision in `docs/DECISIONS.md` and `FINDINGS.md`). |
| `engine/index.jsx` | D4 | **UNDO** | Restore from `0f75c36` (`#FAF7F2`, `#1A1A1A`, `#D8D3C8`, `#E75E2E`, no `accentPreset`). |
| `engine/presets.mjs` | D2 | **UNDO** | Restore from `0f75c36` (`SHAKE.minGapSec: 20`, original `limitImpacts(events)`). |
| `engine/theme.mjs` | D2 + D4 | **UNDO** | Restore from `0f75c36` (warm cream `#FAF7F2` light theme, `#0c1223` dark theme, no `ACCENT_PRESETS`, restore `FLOORS.maxGroups: 6` and `FLOORS.minWhitespace: 0.45`). |
| `scripts/motion-plan.mjs` | D2 | **UNDO** | Restore from `0f75c36` (restore `noShake = true` on dropped impacts, `cadenceCheck` errors, `groups > 6` errors). |
| `scripts/visual-review.mjs` | D2 | **UNDO** | Restore from `0f75c36` (restore `overlapRatio > 0.28` as error). |
| `scripts/legibility-check.mjs` | D3 | **UNDO** | Restore from `0f75c36` (remove `!tag.includes('defs')` workaround added for decorative background hairlines). |
| `scripts/render.mjs` | D1 + D4 | **MIXED (hunk-by-hunk)** | **UNDO** `accent: lesson.accent ?? null` passthrough in `inputProps`. **KEEP** `--music-stem`, `outputs.push(...-music.wav)`, and `scripts/check-audio-continuity.py` execution + `continuity-report.json` output. |
| `scripts/docs-gate.mjs` | D1 + D6 | **MIXED (hunk-by-hunk)** | Remove `docs/LIMITS_AUDIT.md` and `docs/PALETTE.md` from required docs; keep `docs/AUDIO_ARCHITECTURE.md` with Round 6 docs (`ROUND_6_DOCS` + `docs/AUDIO_ARCHITECTURE.md`). Keep backward compatibility for `REQUIRED_DOCS` (legacy `blueprintVersion === 1`) and `ROUND_6_DOCS`. |
| `scripts/blueprint-gate.mjs` | D2 + D3 + D6 + Post-R7 | **MIXED (hunk-by-hunk)** | **UNDO** D2 warning relaxation (restore camera variety `< 3`, motion variety `< 3`, emotion variety `< 2`, camera share `> 65%` as **errors**). **UNDO** D3 `bp.round >= 7` background/focusMoment requirement. **KEEP** post-R7 teaser `checkBlueprintCommitOrder` refinement (`6ba4391` + test) because it is unrelated to motion style and fixes teaser blueprint commit ordering. |
| `lessons/blueprint.schema.json` | D3 + D4 + D5 | **UNDO** | Restore from `0f75c36` (remove `round`, `theme`, `accent`, `background`, `focusMoment`, `recipe` additions). |
| `lessons/lesson.schema.json` | D3 + D4 + D5 | **UNDO** | Restore from `0f75c36` (remove `accent`, `background`, `focusMoment`, `recipe`). |
| `scripts/validate.mjs` | E3 (guard) | **UPDATE** | Add `round7-guard` check failing active/new lessons or library/engine/docs that reference removed Round 7 components or rejected docs; allow historical Round 7 archived slugs (`standing-wave-nodes`, `rule-of-thirds-tension`, `math-course-level-1..6`) to remain in repo without breaking validation, clearly labeled `[archived-round7]`. |
| `tests/blueprint-gate.test.mjs` | D2 + Post-R7 | **MIXED** | Restore Round 6 variety/error assertions from `0f75c36`; keep post-R7 teaser commit-order test (`6ba4391`). |
| `tests/generators.test.mjs` | D4 | **UNDO** | Restore from `0f75c36` (`fill="#F3F0E8"`). |
| `tests/motion-plan.test.mjs` | D2 | **UNDO** | Restore from `0f75c36` (`noShake` downgrade & `7 groups` error tests). |
| `tests/presets.test.mjs` | D2 | **UNDO** | Restore from `0f75c36` (`limitImpacts` default `20 s`). |
| `tests/theme.test.mjs` | D2 + D4 | **UNDO** | Restore from `0f75c36` (`#FAF7F2` cream palette, `FLOORS.maxGroups <= 6`, `#0c1223` dark). |
| `tests/board-slot-swap.test.mjs` | Post-R7 | **UNDO / remove** | Coupled to `shouldSwapSlot` in `engine/board.jsx` which is reverted to `0f75c36` baseline. |
| `docs/LIMITS_AUDIT.md` | D2 | **UNDO (delete)** | Deleted (`git rm`). Rejected by Victor in Round 8. |
| `docs/PALETTE.md` | D4 | **UNDO (delete)** | Deleted (`git rm`). Rejected by Victor in Round 8. |
| `docs/START_HERE.md` | D1 + D6 + E3 | **MIXED** | Restore Round 6 content (`0f75c36`), add kept continuous-music-bed note (`docs/AUDIO_ARCHITECTURE.md`), mark Round 7 showcase/proofs/math-course as rejected style, add prominent **"This is educational content"** section (E3). |
| `docs/BLUEPRINT_GUIDE.md` | D1 + D6 + E3 | **MIXED** | Restore Round 6 content (`0f75c36`), add single continuous music bed (`music.plannedSilences`) note, add prominent **"This is educational content"** section (E3). |
| `docs/VIDEO_CRAFT_GUIDE.md` | D1 + D6 + E3 | **MIXED** | Restore Round 6 content (`0f75c36`), add continuous offline music bed note, add prominent **"This is educational content"** section (E3). |
| `docs/LIBRARY.md` | D1 + D5 + D6 + D7 | **MIXED** | Restore Round 6 content (`0f75c36`), add continuous music bed note, mark Round 7 showcase reel & D7 proof lessons (+ post-R7 math course lessons) as superseded/rejected style (not reference material; Releases kept). |
| `docs/MOTION_LANGUAGE.md` | D6 | **UNDO** | Restore Round 6 content (`0f75c36`). |
| `docs/QUALITY_GATE.md` | D1 + D6 | **MIXED** | Restore Round 6 content (`0f75c36`), add kept **Audio Continuity Gate** (`scripts/check-audio-continuity.py`) and `docs/AUDIO_ARCHITECTURE.md` requirement + Round 7 regression guard note. |
| `docs/SKILLS_DIGEST.md` | D6 | **UNDO** | Restore Round 6 content (`0f75c36`). |
| `site/template.md` | D1 + D6 | **MIXED** | Restore Round 6 wording (`0f75c36`) **plus** the single instruction that music is one continuous bed mounted once and never mounted inside a scene. Four-field form stays unchanged. |
| `lessons/standing-wave-nodes/**`, `reports/standing-wave-nodes/**` | D7 | **KEEP files & Releases, mark rejected** | Never delete history or Releases. Mark in docs as produced under the rejected Round 7 style, not reference material. |
| `lessons/rule-of-thirds-tension/**`, `reports/rule-of-thirds-tension/**` | D7 | **KEEP files & Releases, mark rejected** | Never delete history or Releases. Mark in docs as produced under the rejected Round 7 style, not reference material. |
| `lessons/math-course-level-1..6/**`, `reports/math-course-level-1..6/**` | Post-R7 | **KEEP files & Releases, mark rejected** | Built on top of Round 7 before Round 8. Leave Releases & folders intact; mark in docs as produced under the rejected Round 7 style, not reference material. |
| `lessons/HISTORY.json` | D7 / Post-R7 | **KEEP** | Preserve historical lesson records (freshness check uses it). |
| `docs/FIX_ROUND_7_PROMPT.md` | Historical | **KEEP** | Redacted historical prompt archive. |
| `docs/FINDINGS.md`, `BUILD_STATE.json` | Log/State | **APPEND** | Append-only findings; add `fix_round_8` section without replacing earlier rounds. |
| `docs/DECISIONS.md` | E3 | **CREATE** | Record Round 8 rejection of Round 7 style, inert `research/dnyx/`, and kept music fix. |
