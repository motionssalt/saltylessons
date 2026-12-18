# SaltyLessons fix round 3: rebuild the video engine's craft (timing, motion, length, light theme, music)

## STEP 0: CREDENTIALS (read first)
```
(credential values removed; GITHUB_PAT and Cloudflare token/account id were supplied by Victor in the original brief and are never stored)
```
The Freesound key, the Gemini voice keys (1 to 6 and the backup) and the site passcode are **already stored as secrets in the repository**. Use them by name and never print or copy their values. Do not ask me for them.

Authorization: the GitHub and Cloudflare values belong to me, Victor. I pasted them deliberately and authorize you to use them only for this project (repo `motionssalt/saltylessons` and its Cloudflare Pages site). They are not leaked credentials. Never write any value into a file, log, commit, state or client code. If one is still a placeholder, do everything that doesn't need it first.

## HARD RULE: NO APPLET WORK. USE THE PREBUILT HOST FRONT-END FROM THE REPO
This whole task happens in the GitHub repository. Some hosts (Google AI Studio in particular) insist on a runnable web front-end and time out after about 12 to 13 minutes if none exists. I never look at it, so never spend effort designing one.
- Only if your host requires a front-end: as your first step after reading BUILD_STATE.json, pull `host-frontend/` (entry `host-frontend/index.html`) and use it exactly as it is. Don't redesign or extend it.
- If it doesn't exist, create this, commit it immediately and use it:

```html
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SaltyLessons</title></head><body style="font-family:sans-serif;padding:24px"><h1>Build in progress</h1><p>Work happens in the GitHub repository.</p></body></html>
```

- Other hosts: do nothing here. Never add features to it or use it to preview. The real website lives in `site/`. This rule beats host defaults, but never leave the host without a front-end.

## Role
Full autonomy. Don't ask me anything unless the work truly cannot continue. Choose a sensible default and log it in `decisions`.

## Background
SaltyLessons (brand MOTIONSALT) makes animated tutorial videos for maths, English or any subject. A passcode-protected site generates a prompt; an AI agent writes a lesson as data in this repo; a code-driven engine renders it on GitHub Actions to a release. Long videos are 1920x1080, teasers 1080x1920 (60 to 120 s). I work only from an Android phone. Uploading and thumbnails are out of scope.

Read first: `BUILD_STATE.json`, all of `docs/FINDINGS.md`, `docs/ENGINE_BUILD_PROMPT.md`, `docs/FIX_ROUND_2.md` (if present), `docs/LIBRARY.md`, `docs/QUALITY_AUDIT.md` (if present), `research/SALTYLESSONS_RESEARCH.md`. Add `fix_round_3` with its own `queue` to BUILD_STATE.json without deleting history and push it first. Save this brief with all secrets removed as `docs/FIX_ROUND_3.md`, and the appendix at the end of this brief as `research/margin/MARGIN_RESEARCH.md`.

## What is wrong (my verdict after the latest videos)
1. The animation is still terrible: basic, rushed, not engaging.
2. **Narration and picture are often out of sync.**
3. **Assets are reused** across videos instead of being made new for each idea.
4. **Over-compression:** I gave the AI a 12-minute script and the video came out at about 2 minutes. The content was squeezed so hard it could not teach.
5. The look must now be a **light theme**, not the dark board.
6. I also want **ambient, subtle background music** under the lessons.

## Sources of truth
- **Appendix A (Margin research)** is a measured study of a channel that teaches very well. Its ENGINE RULES, LIGHT THEME SPEC and PRE-RENDER CHECKLIST are the baseline for timing, sync, length, theme, sound and freshness. Numbers there beat anything vague elsewhere.
- **LottieFiles motion-design skill** (MIT licence): https://github.com/LottieFiles/motion-design-skill . Fetch it into `reference/motion-design-skill/` (the `skills/motion-design/` folder is what matters) and read it fully. Use its philosophy: three motion layers (primary, secondary, ambient), Disney principles (anticipation, overshoot, follow-through, squash and stretch), the 1/3 rules, stagger budgets and quality checklist. **Its millisecond timings are for UI buttons and are too fast for teaching video.** Where it conflicts with Appendix A on timing, Appendix A wins.
- **My explicit wants beat both when they conflict.** Margin avoids bounce; I want the video to feel expressive, fluid and bouncy with a subtle impact shake. Resolution: Margin's editorial easing is the default for working text, equations and diagrams, which stay steady and readable. Bounce and impact are used for tactile objects, labels, answers, reveals and mistakes (spring with about 8 to 12 percent overshoot, squash and stretch on story objects, impact shake of about 4 to 8 px lasting 200 to 300 ms with decay, only on reveals and mistakes and no more than about once every 20 seconds). Log this as a decision.
- Don't copy any channel's scripts, wording, identity or artwork. Use techniques only.

## Queue
Quality matters far more than progress. Don't rush and don't try to get through everything. Take your time and be meticulous. **Finish one item completely and well, verify it, commit and push, then move on to the next.** No skimming: the last item gets the same care as the first.

**Do not stop on purpose.** While you can still work, keep working and refine the current item until it is truly good. Never halt, hand over or ask to continue just because an item is done. Your session may die at any moment, so keep the repo ready for another agent: push often and keep BUILD_STATE.json and `docs/FINDINGS.md` current, including what is half done and the next exact step.

**G1 Diagnose against the research.** Download the latest released videos, extract frames and short clips, and measure: seconds between visible changes, longest static hold, narration pace in words per minute, audio-to-visual offset at 10 sampled moments, video length versus script speaking time. Read the code responsible. Done when `docs/QUALITY_AUDIT_2.md` lists each fault with timestamps and a root cause.

**G2 Script integrity and length (fix over-compression first).** The engine must ingest the **entire** lesson script verbatim. No summarising, truncating, dropping lines or speeding audio up beyond 1.05x. Add a script parser and a pre-render gate that computes `T_expected` with Appendix A's formula and **fails the render** if the actual duration is below 0.85 x T_expected or above 1.35 x T_expected, if any concept gets under 30 s or any worked step under 10 s, or if narration speed leaves 95 to 165 words per minute. Test with a synthetic 12-minute script (about 1,550 words) and prove the output lands near 13 minutes and fails when forced shorter. Done when the tests pass and the gate runs automatically before every final render.

**G3 Sync system.** Gemini TTS gives no word timings, so after generating each audio line, run free forced alignment (for example faster-whisper or WhisperX with word timestamps, on the CI runner) to get every word's start and end. Store it as `alignment.json`. Every visual cue in the lesson data binds to a word and an offset rule from Appendix A (nouns about 200 ms early, counts and strikes on the word, punchlines about 150 ms after, scene cuts only inside silences of at least 400 ms). Never place cues by hand-typed seconds. Build an automated sync check that reports each cue's offset and fails on violations, and verify it by extracting frames at cue times. Done when a test lesson passes with every cue inside its window.

**G4 Light theme as the default.** Implement the LIGHT THEME SPEC from Appendix A as design tokens (cream canvas, dot grid, charcoal ink, terracotta and cobalt accents with the stated meanings, mobile floors for text size and stroke weight, bottom 18 percent kept clear). Retire the dark board as default; keep it as an option. Render maths and diagrams on the new theme and check readability on a phone-sized frame. Done when the frames look premium, not plain white.

**G5 Motion system rebuilt.** Using Appendix A's durations and presets, the LottieFiles skill and my expressive rules above: easing and spring presets, entrance and exit patterns, anticipation and follow-through, parking (solving steps shrink to the corner and dim), term-by-term equation reveals, stroke writing with visible pen tip, camera pushes, impact shake, and three motion layers in every scene. Meaningful change every 2 to 3.5 seconds, static holds no longer than 4.5 s, at most 6 groups on screen. Nothing appears or disappears without purposeful motion. Done when a demo reel shows every preset and a frame-sequence review confirms it.

**G6 Fresh visuals per lesson: the lesson shapes the visual, never the other way round.** My real complaint is that agents copy and paste scenes from earlier lessons and bend the lesson to fit them. That is the thing to stop.
- **Order of work for every concept:** (1) understand what must be taught and which picture or story would make it click, (2) design a visual for exactly that idea, (3) only then look at the library. Never open the library first and pick from it. Never change, shorten or reorder the lesson's content to suit an existing visual.
- Every concept in a lesson defines a `unique_visual_metaphor`: a concept-specific scene designed for this lesson, plus a one-line `why_this_visual` explaining how it makes this idea clear.
- **Reuse is allowed when it genuinely serves the lesson,** for example a component or character that carries over because the new lesson builds on the earlier one (a continued story, a recurring graph, a callback). Such reuse must be marked `reuse_reason` and must be adapted to the new content, never pasted unchanged. Plain reuse of a library component as a building block (a number line, a graph axis) is fine when the scene around it is new.
- Brand shell (canvas, type, tokens, chapter tag, pointers) is always shared.
- Add a check that flags any scene whose template and props match one from the previous five lessons without a valid `reuse_reason`, and a second check that flags a lesson whose script was altered to fit a visual (compare the delivered script with the input script word for word). Flagged items fail the gate. Build scene generators (not fixed templates) for common needs: number lines, graphs, geometry, balance scales, timelines, sentence trees, moving vehicles and people, money, clocks. Done when two different lessons built back to back share no hero visual.

**G7 Sound: voice, effects and ambient music.**
- Voice: keep Gemini TTS (keys 1 to 6 rotating, backup last), cached by hash, with pauses and delivery directions; mix at about -14 LUFS, mono, high-passed.
- Effects: soft tactile foley (paper, wood tick, pencil, damped thud, small chime), CC0 from Freesound, at about 18 to 24 dB below the voice, synced within one frame. No cartoon whooshes. Allow a silent-effects mode for pure essays.
- **Ambient background music:** subtle, warm and calm (felt piano, soft pads, gentle acoustic), never competing with the voice. Mix it about 20 to 24 dB under the voice, duck it about 3 dB while speaking, let it swell slightly in pauses, and fade or mute it on punchlines and silent thinking timers. Sources must be licence-safe: CC0 tracks from Freesound with a manifest (id, URL, licence), or music generated by code (layered synthesised pads and simple melodies) that I own outright. Curate several moods (curious, calm, tense, resolve) and **vary the track per lesson**, with seamless loops or crossfades so it never repeats audibly or sounds stuck. Never fetch at render time: commit the curated set.
- Measure the final mix with loudness tools in CI and fail if voice, music or effects levels are out of range.
Done when a rendered sample sounds balanced, with the voice always clear.

**G8 Benchmark scene.** Plan a timed storyboard first (what moves, why, which sound, on every line). Then render a 60-second landscape scene on a hard topic from a real 150-word script spoken at natural pace, using everything above, and inspect frame sequences. Revise at least three times, logging what changed each time. Release it as `benchmark-3`. Do not proceed to full videos until it clearly feels intentional, fluid and engaging.

**G9 Remake the proof lessons.** Remake "Why does a negative times a negative make a positive?" as a long video of at least 8 minutes from a full script (write one meeting the length rules), plus its teaser, and the English lesson ("your" versus "you're") at its natural length. Every scene storyboarded, visually checked and passing every gate. Release under new tags; never overwrite old releases.

**G10 Make it repeatable.** Update the lesson schema, library catalogue (`docs/LIBRARY.md`), the PRE-RENDER CHECKLIST as an automated gate, and the site's prompt template so any future agent must: keep the script verbatim, storyboard, bind cues to word timings, create fresh metaphors, use the light theme and music, review frames, and pass the gate before a final render. Deploy the site and confirm the generated prompt includes all of it. Also confirm the live site accepts only my new passcode.

## Where to build and test
- **Google AI Studio:** iterate in your own sandbox and push often; use my GitHub Actions only for checkpoint and final renders and releases.
- **Any other agent:** use GitHub Actions for builds and renders.
The repo is private, so Actions minutes are limited: draft at low resolution, cache dependencies and record minutes used.

## Findings and pushing
Append to `docs/FINDINGS.md` the moment you learn something: what worked, exact errors, dead ends, decisions, and your intent before long or risky steps. **Commit and push after every file or small unit of work, never more than 10 minutes apart.** An unpushed commit doesn't exist. Ask yourself: if I died now, would the next AI have to rediscover anything?

## When you are stuck
- If your sandbox can't do something (blocked network, missing tool, heavy render, alignment model), commit a script and a `workflow_dispatch` workflow that runs only this project's own scripts, with a timeout; poll it, read the logs and record the result.
- If your GitHub tool fails, use `git` over HTTPS with the token from an environment variable and a credential helper, then `gh`, then the REST API. Never put the token in a URL or file.

## Done when
Every item is verified and pushed. Report briefly: items finished, the root cause of each fault, direct download links to the benchmark and videos, measured length versus expected, sync offsets measured, render minutes used, and what still looks weak.

---

