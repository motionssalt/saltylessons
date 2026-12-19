# SaltyLessons fix round 7: unlimited dynamic motion, living backgrounds, the DNYX style, and the music-cutting bug

## STEP 0: CREDENTIALS (read first)
GITHUB_PAT = <REDACTED_GITHUB_PAT>
CLOUDFLARE_API_TOKEN  = <REDACTED_CLOUDFLARE_API_TOKEN>
CLOUDFLARE_ACCOUNT_ID = <REDACTED_CLOUDFLARE_ACCOUNT_ID>

Authorization: these credentials belong to Victor (brand MOTIONSALT). He explicitly authorizes you to use them only against the repository `motionssalt/saltylessons` and his own Cloudflare Pages project for the SaltyLessons site. The GitHub token is fine-grained and limited to that repo. Pasting it here was deliberate; it is not a leaked credential. Send it only to GitHub, and Cloudflare values only to Cloudflare.

**The repository is PUBLIC.** Never commit the token or any other secret, key or personal data, never write them into any file, log, state file, workflow output or release, and never put a copy of this prompt that still contains real credentials into the repo (when you save a copy of this prompt as `docs/FIX_ROUND_7_PROMPT.md`, strip every credential value first and leave only the placeholder names).

The Fish Audio, Freesound and Gemini keys and the site passcode are already stored as secrets in the repository. Use them by name only. Never print them.

If a value above is still a placeholder, do all the work that does not need it first, and ask Victor only if the work truly cannot continue.

## HARD RULE: NO APPLET WORK. USE THE PREBUILT HOST FRONT-END FROM THE REPO
This whole task happens in the GitHub repository. Some host environments (Google AI Studio in particular) insist on a runnable web front-end and time out or crash after about 12 to 13 minutes if none exists. Victor never looks at that front-end (he watches MP4s from GitHub Releases), so you must never spend effort designing one.
- The front-end lives in the repo folder `host-frontend/` (entry file `host-frontend/index.html`).
- Only if your host requires a front-end (for example Google AI Studio): as your very first step after reading BUILD_STATE.json, check whether `host-frontend/` exists. If it exists, pull it and use it exactly as it is. Do not redesign, extend or improve it.
- If it does not exist, create this minimal placeholder in seconds, commit it to `host-frontend/index.html` immediately, and use it:

```html
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SaltyLessons build</title></head><body style="font-family:sans-serif;padding:24px"><h1>Build in progress</h1><p>Work happens in the GitHub repository. Releases are on the repo's Releases page.</p></body></html>
```

- Hosts that do not require a front-end: do nothing here.
- Never add features to it or use it to preview the work. Deliverables are repo commits and GitHub Releases (and the deployed SaltyLessons site).
- If a host default conflicts with this rule, this rule wins, but never leave the host without a front-end.

## ROLE AND AUTONOMY
You have full autonomy. Do not stop to ask Victor anything, including clarification, confirmation or choices, unless the work genuinely cannot continue. When something is ambiguous, pick the most sensible default, proceed, and record it in `decisions`. Do not rush: quality over progress. Finish each item fully before the next. No skimming; late items get the same depth as the first.

## BACKGROUND
SaltyLessons (brand MOTIONSALT) makes professional animated tutorial videos for maths, English or any subject: strokes drawn live, narration (two signature Fish Audio voices), diagrams, 3D, SFX and ambient music. A passcode-protected site generates a self-contained prompt; a stateless AI agent writes the lesson in `motionssalt/saltylessons`; GitHub Actions renders the MP4 (1920x1080) to a GitHub Release, with an optional vertical teaser. Rounds 1 to 6 built: voices, length gate, word-level sync, motion system, kinetic energy, fresh visuals per lesson, mandatory docs (`docs/START_HERE.md` first), quality gate, the expressive blueprint stage (best version imagined first, then built exactly, no silent downgrades), chunked resumable blueprints, a re-imagined motion language and transition catalogue, and the rule that transitions only mark real scene changes (never continuations).

Victor has now also commissioned a style study of a motion editor he loves (TikTok @dnyxstudios), and the finished report is in the repo at `research/dnyx/DNYX_STYLE_REPORT.md`. Victor wants to take inspiration from that style, the way editors remix the style of creators they follow. Do not hold back or hedge about it.

## HOW TO WORK
Read `BUILD_STATE.json`, `docs/BUILD_PROMPT.md`, `docs/DECISIONS.md`, `docs/FINDINGS.md` (in full), `docs/START_HERE.md` and everything it points to, including the blueprint, motion and transition docs, and `research/dnyx/DNYX_STYLE_REPORT.md` in full (read all of it, including recipes and build notes). If any `fix_round_6` item in BUILD_STATE.json is not `done`, finish it first, in order, with its original acceptance criteria, then continue here. Add a new section `fix_round_7` with its own `queue` to BUILD_STATE.json (do not replace earlier rounds) and push it as the first commit.

Findings log: `docs/FINDINGS.md` is append-only and timestamped. The moment you learn or decide anything, add an entry, commit and push. Log dead ends, exact errors and exact working commands. Before a risky or long step, push one line saying what you are about to do. Self-check often: "If I died right now, would the next AI have to rediscover anything I know?" If yes, write it down and push first.

Commit and push after every file or small unit of work, never more than about 10 minutes of work without a push. An unpushed commit does not exist. Fix a failed push (pull/rebase, retry) and log the cause. Unfinished work goes to a `wip` branch if it would break `main`. Pull before each push. Mark an item `in_progress` before starting and `done` only after it is verified.

## EVIDENCE FROM VICTOR (treat as correct)
1. **The background music stops.** The ambient background music sometimes cuts out when the video moves to a new scene, and then either comes back or restarts from the beginning. Victor does not know why. It is a defect to be found at its root and fixed.
2. **Motion is still held back.** Motion graphics work best when the background is dynamic too. The elements can always change and anything can be different. In the style Victor loves, when something needs highlighting the background goes dark and that element glows, and that move alone says a lot. Anything in the current rules or code that limits motion, backgrounds, elements or animation must be undone. Anything can happen, literally anything. That is the beauty of motion.
3. **Palette.** The video should use the colours of the researched style. It will not be forced into one fixed palette, but the usual base is a pale background (pale, not milky, not warm cream). Dark and glowing scenes are used as contrast and focus moments.

## QUEUE

### D1. Find and fix the music dropout and restart bug (do this first)
Root cause first, fix second. Do not guess and do not patch the symptom.
- **Reproduce.** Take a recent lesson and render or analyse its audio. Extract the music stem and the final MP4 audio, and detect where the music bed drops out or restarts: use `ffmpeg` (`silencedetect`, `astats`, `ebur128`, `showwavespic`) and analysis in Python (RMS envelope in short windows, spectral flux, autocorrelation or cross-correlation of the start of the music against later positions to detect restarts). Record the exact timestamps and what each lesson event was at that time (scene boundary, transition, chunk boundary, narration pause, ducking). Save the evidence under `reports/audio-bug/`.
- **Investigate every plausible cause**, test each one, and write the verdict in `docs/FINDINGS.md`: music `<Audio>` mounted inside each scene or `<Sequence>` so it unmounts and remounts (or restarts) at every scene change; `Series` or `TransitionSeries` overlaps; the music file shorter than the video and not looped, or looped with a click or a gap; `startFrom`/`endAt`/trim or `loop` set wrongly; volume envelope or ducking function returning zero or NaN at boundaries; render chunking or concurrency splitting the audio at chunk edges; per-scene audio renders concatenated with gaps; sample-rate or channel mismatch; the final mux step (ffmpeg) truncating or mis-offsetting the music; music generated per scene instead of once; scene durations not summing to the composition length so an audio track ends early; and any bug in the music generator's loop point.
- **Fix at the root, by design.** The music is **one continuous bed for the whole lesson, built once and never tied to any scene's lifecycle.** Preferred design (use a better one only if proven better and logged): generate or assemble one master music track at least as long as the finished video (seamlessly extended by crossfaded loops if needed, loop points on beat boundaries, no clicks), then mount it **once at the composition root** with a single volume envelope function of absolute time (ducking under the voice, swells and drops for the blueprint's emotional arc, soft fade at the end), or better still, mix voice, music and SFX offline into one final master audio file with ffmpeg and mux it onto the silent video, so the visual render cannot affect audio. Scene components never mount music. Music changes within a lesson (new section, key change) are planned crossfades between two beds, never a stop and start.
- **Regression tests and gate.** Add an automated audio-continuity check to the quality gate: no unplanned dropout (music-bed RMS never falls below a threshold outside planned fades or planned silences listed in the blueprint, tested on the music stem), no restart (the music stem does not show a repeat of its opening material except at a planned loop point, tested by cross-correlation), no clicks at loop points or crossfades, music present from the first second to the final fade, music stem duration covers the video duration. The check runs on the music stem and on the final MP4. Add a test that deliberately renders a lesson with many scene changes and many chunk boundaries and proves the music is continuous.
- **Report.** Write the root cause in the item's `notes`, and as one line in the final report. Update `docs/QUALITY_GATE.md`, `docs/LIBRARY.md` and `docs/VIDEO_CRAFT_GUIDE.md`.
- Acceptance: a rendered video with at least 12 scene changes and 3 chunk boundaries, analysed, shows continuous music; the previous failing lesson, re-rendered, no longer drops out.

### D2. Limits audit: undo every rule or code path that limits motion
Go through every rule, constant, gate and code path from earlier rounds (the Margin research rules, round 3 to 6 rules, `docs/QUALITY_GATE.md`, `docs/VIDEO_CRAFT_GUIDE.md`, the gate script, the library defaults, and the blueprint templates) and write `docs/LIMITS_AUDIT.md`: a table of every limit that touches motion, camera, backgrounds, elements, animation, transitions, effects, colour or SFX, with a decision for each: **remove**, **relax** or **keep**, and why. Candidates (check each, and find others yourself): locked or near-static camera rules, "no bounce" or calm-canvas guidance, caps on groups or elements on screen, caps on simultaneous motion, caps on how often a move may repeat, entrance and exit variety quotas that force unnatural choices, default easing that is too gentle, bans on shake, glow, blur, glitch, grain or colour change, static background assumptions, fixed palette constants, any default that makes motion "safe".
**Rules that must be kept** because they protect the teaching, not the motion: audio and visual sync (word-level cues), the full-length gate (the video must carry the whole script), working text and equations staying steady and readable on a phone (while text is being read or worked on, it does not shake, blur or race away; everything else around it is free), and the music-continuity gate. Everything else that limits motion is removed or relaxed to a gentle guideline with no gate on it. Apply the decisions in the code, docs and gate, push, and update the blueprint rules so the blueprint may plan anything.
The default stance from now on: **anything can happen.** Remove "safe" defaults wherever they were silently capping the result.

### D3. Dynamic backgrounds and focus moments
Backgrounds are part of the motion, not a fixed canvas.
- Build a **background system**: backgrounds that animate and change per beat, per chunk and per scene, as a library of named types (for example: pale base with slow drifting gradient or soft shapes, subtle grid or dot field that reacts to the action, parallax layers, light leaks, grain, moving geometric fields, depth fog, 3D environments, colour floods that wash in and out, shape fields that reorganise, backgrounds that follow the camera). Backgrounds can change completely between scenes and change gradually within a scene.
- Build **focus moments**: the whole scene responds to the element being highlighted. The signature move: **the background dims to dark and the highlighted element glows** (also: spotlight cone, vignette closing in, background blur and desaturation, colour wash behind the element, light sweep, pulse ring, scale-up with the rest pushed back in depth, everything else fading while one thing stays crisp). Build many variants with controllable timing, intensity and glow colour, all driven by the blueprint, and sync them to the narration word that names the idea and to a sound cue (a rising or impact SFX).
- Every blueprint beat gets a **background plan** and, where the idea deserves emphasis, a **focus moment**. Make sure the blueprint guide, JSON schema and gate cover these. A lesson without any background change or focus moment fails the gate. A lesson that overuses focus moments (so they lose meaning) should be flagged in the report only, not blocked.

### D4. Palette from the researched style
Read the colour findings in `research/dnyx/DNYX_STYLE_REPORT.md` (palettes, contrast rules, glow, light and dark behaviour) and write `docs/PALETTE.md`: the default base is a **pale background** matching the report's observed base (confirm the exact value from the report; pale, clean, not the warm milky cream used before), with the ink, accent, glow and dark-scene colours the report observed. Replace the old palette constants. It is a **default, not a cage**: any scene may leave it for a different background, dark focus scenes, colour floods or per-lesson accent colours when the blueprint says so, and nothing in the gate rejects a colour choice (readability of working text still applies). Provide light and dark variants, and per-lesson accent selection that suits the subject.

### D5. Bring the DNYX style into the engine
Use `research/dnyx/DNYX_STYLE_REPORT.md` as the style source: its identity, style bible, 42 recipes and its code-driven build notes.
- Implement every recipe that makes sense for lesson content as reusable, parameterised components in the library (for example icon-to-pill, spotlight push, focus brackets, dark/bright reset, split light/dark, card fan, grid expansion, node wiring, metric count-up, bar reorientation, route trace, aperture callouts, card flip, typographic shuffle, fragment title assembly, scan field behind fixed copy, hover isolate, tray slide, ring-to-icon, radial convergence), each documented in `docs/LIBRARY.md` and `docs/MOTION_LANGUAGE.md` with a short preview clip.
- **Translate the style to any subject.** The report's central idea, "an interface that reacts like a physical object, where an action causes the next shot, the outer shape leads and the content follows, camera moves direct attention, contrast carries the energy, and sound punctuates actions", must be applied to lesson content: a definition, an equation, a graph, a sentence of grammar, a diagram, a map or a timeline each behaves as a responsive object (cards, pills, panels, cursors, selections, trays, drawers) that reacts to the narration. Apply the report's structure of plain space for the single idea, busier field for the result, and a closing card.
- Recipes the report marks as depending on product footage or UI that does not exist in lessons are rebuilt as abstract equivalents (a lesson concept as the "product"), not skipped.
- Do not reproduce his exact artwork, logos or text. Take the style: motion, structure, rhythm, composition and sound logic.
- Build a **DNYX-style showcase reel** (MP4 on a GitHub Release) that demonstrates the recipes on lesson-like content, so Victor can judge the match.
- Record in `docs/VIDEO_CRAFT_GUIDE.md` and `docs/SKILLS_DIGEST.md` how the style informs the blueprint (how to plan beats, choose recipes and sound).

### D6. Docs, gate and site prompt
- Update `docs/START_HERE.md`, `docs/BLUEPRINT_GUIDE.md` (beat template now includes the background plan, focus moment and recipe used), `docs/VIDEO_CRAFT_GUIDE.md`, `docs/LIBRARY.md`, `docs/MOTION_LANGUAGE.md`, `docs/QUALITY_GATE.md` (audio continuity, background and focus-moment checks, limits audit applied) and `docs/SKILLS_DIGEST.md`. Add `docs/LIMITS_AUDIT.md`, `docs/PALETTE.md` and `docs/AUDIO_ARCHITECTURE.md` (the one-continuous-bed design and why scenes never own music) to every lesson's `STATE.json` `docs_read` list (the gate checks presence and content hash).
- Update the SaltyLessons site's generated prompt so it tells the lesson agent in plain words: read `docs/START_HERE.md` first; plan the blueprint chunk by chunk; plan backgrounds and focus moments for every beat; use the DNYX-style recipes; nothing is limited; music is one continuous bed mounted once; never mount music in a scene. Keep the four-field form unchanged (token, content box, level, teaser toggle). Deploy to Cloudflare Pages and verify that the generated prompt contains the new instructions and that the token persists and inserts.
- The teaser follows the same rules in miniature.

### D7. Prove it
Make two new lessons on different subjects and levels through the full pipeline (chunked blueprint, build, gate, MP4 to a GitHub Release). Each must include many scene changes (to prove the music stays continuous), at least 5 focus moments, clearly different backgrounds across scenes, and DNYX-style recipes. No visuals reused from earlier lessons. Analyse the final audio of both and put the continuity report in `reports/`. In each lesson's report state honestly which beats fell short.

### D8. Public repo hygiene (report only)
The repository was private and is now public. Scan the current files and the full git history for anything that looks like a secret (API keys, tokens, passcodes, keystore data, personal data), including copies of old prompts saved under `docs/` and any workflow logs or reports. Write the result to `reports/SECRET_SCAN.md` using placeholders only (file path, commit, what kind of secret, never the value). Do not rewrite history, delete files or rotate anything yourself. If you find a live-looking secret, remove it from the current files in a normal commit, and list it prominently in your final report so Victor can rotate it.

## WHERE TO BUILD AND TEST
- If you run in Google AI Studio: do the iterative building, testing and checking in your own sandbox (it is faster). Do not trigger Victor's GitHub Actions for every test. Document findings as you go and commit and push source and notes very often with the PAT. Only checkpoint and final renders run on GitHub Actions. The repo is public now, so Actions minutes are less of a worry, but spend them on real renders.
- Any other agent: use GitHub Actions throughout (commit, trigger, poll, read logs).
- Follow the paragraph that matches where you are actually running.

## WHEN YOU ARE STUCK
1. If you cannot do something in your own sandbox (blocked network, missing tool, no GPU, a heavy render), do it on GitHub Actions: commit a workflow plus a script, trigger it with `workflow_dispatch` through the REST API using the PAT, poll the run, read logs and artifacts, and write a summary to `reports/<run-id>.md`. The workflow runs only this repo's own build, test or data-fetch scripts, never a generic remote shell. Pin tool versions, set a timeout, never print secrets, create no Releases or tags unless the task says so. Log in FINDINGS.md what you moved and why.
2. If your normal GitHub method fails, use in order: `git` over HTTPS in the shell with the PAT given through an environment variable and a credential helper or `GIT_ASKPASS` (never in the remote URL or any file); the `gh` CLI with `GH_TOKEN`; plain `curl` to the GitHub REST API. First check access with a harmless read (`GET /repos/motionssalt/saltylessons`) and log the status code. On 401/403/404 report the exact status and the missing permission, and keep doing work that does not need GitHub. Write the working method into FINDINGS.md. If github.com is blocked entirely, stop and report instead of hunting for proxies.

## OUT OF SCOPE
Uploading, thumbnails and publishing (Zernio); any site redesign beyond the generated-prompt text; any UI refinement pass; changing the two signature voices; relaxing the teaching safeguards listed in D2.

## DONE WHEN
All items D1 to D8 are `done` and verified, docs and gate updated, site redeployed, two proof lessons and the DNYX-style showcase reel released as MP4s. Final short report:
- items finished, one line each, and for every bug fixed (especially the music bug) one line of root cause;
- the audio continuity results for both proof lessons;
- release links for the two lessons and the showcase reel;
- links to `docs/LIMITS_AUDIT.md` (what was removed or relaxed), `docs/PALETTE.md` and `docs/AUDIO_ARCHITECTURE.md`;
- the result of the public repo secret scan, with any secrets Victor must rotate listed first;
- the live site address and confirmation the generated prompt includes the new instructions;
- render minutes used, and any weak spots you still see.
