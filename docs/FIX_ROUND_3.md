# SaltyLessons fix round 3 (merged): rebuild the video engine's craft (timing, immersion, motion, length, light theme, music) and switch the voice to Fish Audio

## Credentials
Credentials live only in GitHub Actions secrets: `FISH_AUDIO_API_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `FREESOUND_API_KEY`, `NEW_SITE_PASSCODE`, `GEMINI_API_KEY_1..6`, `GEMINI_API_KEY_BACKUP`. Never write any secret value into a file, log, commit, state or client code.

## Host front-end rule
This whole task happens in the GitHub repository. Hosts that require a runnable web front-end pull `host-frontend/` (`host-frontend/index.html`) as-is without extending it; the real website lives in `site/`.

## Background
SaltyLessons (brand MOTIONSALT) makes animated tutorial videos for maths, English or any subject. Long videos are 1920x1080, teasers 1080x1920 (60 to 120 s).

## What is wrong
1. The animation is still terrible: basic, rushed, not engaging.
2. Narration and picture are often out of sync.
3. Assets are reused across videos instead of being made new for each idea.
4. Over-compression: a 12-minute script came out at about 2 minutes.
5. The look must now be a light theme, not the dark board.
6. Ambient, subtle background music under the lessons.
7. Gemini TTS keeps returning errors, so the narration voice switches to Fish Audio (with Gemini fallback).

## Specific visual complaints
- Remove the "KEEP THIS" card: delete that component type and any similar small caption, tip or note boxes from the engine and the library.
- Everything must be readable on a phone without zooming: text >= 26 px at 1080p (labels >= 36 px, equations >= 64 px, graph strokes >= 3 px). Add an automated frame-text floor check and a ~400 px width blur check. Prefer one big idea per screen; split across scenes instead of shrinking.
- Use the space: make the hero visual and labels big.
- Not immersive (tells, doesn't show): every visual claim/action in narration must be enacted on screen with real motion.
- Not limited to 2D: use 3D when depth clarifies the idea, plus real camera moves, zooms through scales, morphs, simulations, particles, shaders, physics motion.
- Concrete, deliberate style: no tiny, malformed, clipped or cluttered shapes.

## Sources of truth
- Appendix A (`research/margin/MARGIN_RESEARCH.md`): baseline for timing, sync, length, theme, sound, freshness.
- LottieFiles motion-design skill (`reference/motion-design-skill/skills/motion-design/`): three motion layers, Disney principles, 1/3 rules, stagger budgets, checklist. Appendix A wins on millisecond timing conflicts.
- Explicit expressive rules: Margin's editorial easing is default for working text, equations and diagrams; spring (8-12% overshoot), squash/stretch and 4-8 px impact shake (200-300 ms with decay, max once/20 s) for tactile objects, labels, answers, reveals and mistakes.

## Queue
- **G1 Diagnose against the research:** `docs/QUALITY_AUDIT_2.md`.
- **G2 Script integrity and length:** Verbatim ingestion, `T_expected` pre-render gate, 12-min synthetic script test.
- **G2b Switch the voice to Fish Audio:** Primary provider (`POST https://api.fish.audio/v1/tts`, `model: s3-pro-free`), probe documented in `docs/FISH_AUDIO_NOTES.md`, audition >= 6 voices & pre-release samples, natural sentence chunking, bracket tags translated from delivery notes, retries/backoff/cache, Gemini fallback (never robotic fallback), -14 LUFS mono high-pass, alignment verified, 60s and 3m samples rendered.
- **G3 Sync system:** Forced alignment (`alignment.json`), word-bound cues, silence-only scene cuts >= 400 ms, automated sync check.
- **G4 Light theme default:** Appendix A tokens, dark board retired as default (kept as option), remove KEEP THIS card, phone floors (>= 26px text, >= 36px labels, >= 64px equations, >= 3px strokes), automated frame-text scan & 400 px blur check, phone-frame review.
- **G5 Motion system rebuilt:** Easing/springs, entrances/exits, anticipation/follow-through, parking, term-by-term equation reveals, pen-tip strokes, camera pushes, impact shake, three motion layers, 2-3.5s cadence, <=4.5s static holds, <=6 groups, demo reel + frame-sequence review.
- **G5b Immersion (show it, don't just say it):** `enacts` cue field + automated check, real camera zoom through scales (curve flattening into straight line), 3D scene layer (light-theme matched, crisp phone-readable vectors), bespoke techniques documented in `docs/LIBRARY.md`, deliberate construction + per-cue visual review, demo verified.
- **G6 Fresh visuals per lesson:** Order of work (concept -> visual -> library), `unique_visual_metaphor` + `why_this_visual`, `reuse_reason`, cross-lesson template/prop check, verbatim script check, scene generators (number lines, graphs, geometry, balance scales, timelines, sentence trees, vehicles/people, money, clocks), two back-to-back lessons share no hero visual.
- **G7 Sound:** Fish Audio voice (-14 LUFS), CC0/owned tactile foley (-18 to -24 dB), ambient music (-20 to -24 dB, -3 dB ducking, swell in pauses, mute on punchlines/timers, varied per lesson, silent-effects mode), CI loudness fail gate.
- **G8 Benchmark scene:** Storyboarded 60s landscape scene (~150 words) with real zoom and 3D moment, >= 3 audited revisions, released under a new tag (`benchmark-3-v2` so `benchmark-3` is never overwritten).
- **G9 Remake the proof lessons:** "Why does a negative times a negative make a positive?" (>= 8 min long + teaser) and "your" vs "you're", storyboarded, visually checked, passing every gate, released under new tags.
- **G10 Make it repeatable:** Update schema, `docs/LIBRARY.md`, PRE-RENDER CHECKLIST gate, `site/template.md`; deploy site; verify generated prompt & passcode.
