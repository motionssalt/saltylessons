# SaltyLessons fix round 6: chunked premium blueprints and re-imagined motion (nothing held back)

## STEP 0: CREDENTIALS (read first)

Authorization: these credentials belong to Victor (brand MOTIONSALT). He explicitly authorizes you to use them only against the repository `motionssalt/saltylessons` and his own Cloudflare Pages project for the SaltyLessons site. The GitHub token is fine-grained and limited to that repo. Pasting it here was deliberate; it is not a leaked credential. Keep it out of logs, files, commits and BUILD_STATE.json (names only) and send it only to GitHub. Cloudflare values go only to Cloudflare.

The Fish Audio, Freesound and Gemini keys and the site passcode are already stored as secrets in the repository. Use them by name only. Never print them or write them into any file, log, commit, state file or client code.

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
SaltyLessons (brand MOTIONSALT) makes professional animated tutorial videos for maths, English or any subject: strokes drawn live, narration (two signature Fish Audio voices), diagrams, 3D when useful, SFX and ambient music. A passcode-protected site generates a self-contained prompt; a stateless AI agent writes the lesson in the repo `motionssalt/saltylessons`; GitHub Actions renders the MP4 (1920x1080, always) to a GitHub Release, with an optional 60 to 120 s vertical 1080x1920 teaser. Rounds 1 to 5 are done or in place: voices, full-length gate, word-level sync, light theme, motion system, kinetic energy, fresh visuals per lesson, mandatory docs (`docs/START_HERE.md` and the rest), quality gate, and (round 5) the **expressive blueprint stage**: before any animation, the agent writes `lessons/<slug>/BLUEPRINT.md` and `blueprint.json`, imagines the best version of every beat with no regard for difficulty, then builds exactly that with no silent downgrades, checked by a blueprint-versus-video gate.

## WHAT VICTOR STILL SEES (evidence, treat as correct)
1. **The planning itself is rushed and held back.** An agent that feels it must finish the blueprint quickly writes a weak, mediocre one, and the video inherits that. If the agent dies in the middle of a blueprint, the work is lost or the next agent has to start over.
2. **Motion still feels weak.** Even in the planning stage the agent seems unable to think up certain things. Victor has said this several times and does not want to say it again: motion needs to be re-imagined from scratch, bolder, more varied, more alive.
3. **Transitions, on-screen elements, animation, SFX and motion are all under-planned and self-limited.** None of them may be limited. The planning must cover all of them in full.

## HOW TO WORK
Read `BUILD_STATE.json`, `docs/BUILD_PROMPT.md`, `docs/DECISIONS.md`, `docs/FINDINGS.md` (in full), `docs/START_HERE.md` and everything it points to, including `docs/BLUEPRINT_GUIDE.md`. Add a new section `fix_round_6` with its own `queue` to BUILD_STATE.json (do not replace earlier rounds) and push it as the first commit. Keep a copy of this prompt at `docs/FIX_ROUND_6_PROMPT.md`.

Findings log: `docs/FINDINGS.md` is append-only and timestamped. The moment you learn or decide anything, add an entry, commit and push. Log dead ends, exact errors and exact working commands. Before a risky or long step, push one line saying what you are about to do. Self-check often: "If I died right now, would the next AI have to rediscover anything I know?" If yes, write it down and push first.

Commit and push after every file or small unit of work, never more than about 10 minutes of work without a push. An unpushed commit does not exist. Fix a failed push (pull/rebase, retry) and log the cause. Unfinished work goes to a `wip` branch if it would break `main`. Pull before each push. Mark an item `in_progress` before starting and `done` only after it is verified.

## QUEUE

### C1. Chunked blueprint writing (resumable, never rushed)
Change the blueprint stage so it is written in chunks, one chunk at a time, never in one pass.
- **Chunking.** After the script is final, split the lesson into chunks along natural teaching boundaries (an intro, each concept, each worked example, a recap), each roughly 20 to 60 seconds of finished video (about 8 to 25 beats). Write the chunk plan first to `lessons/<slug>/blueprint/CHUNKS.json` (chunk ID, script span, intended emotional arc, planned duration) and push it.
- **One chunk, one file, one push.** Each chunk is written fully to `lessons/<slug>/blueprint/chunk-01.md`, `chunk-02.md`, and so on, with the matching machine-readable beats in `chunk-NN.json`. Commit and push after each chunk, and update `CHUNKS.json` status (`pending`, `in_progress`, `written`, `reviewed`). `BLUEPRINT.md` and `blueprint.json` are assembled from the chunks only at the end and are never the working copy.
- **Resumable.** A fresh agent reads `CHUNKS.json`, finds the first chunk not `written`, reads the previous chunk's file and the continuity notes, and carries on. Each chunk file ends with a short `continuity` block: the visual language in use, the running motifs and callbacks, the colour and motion palette so far, what is still on screen at the end, and what the next chunk must pick up.
- **Depth over speed.** The agent must not shorten a chunk to get finished sooner. The chunk-review rule below replaces any pressure to hurry. Time is not a reason to write a weaker chunk, and a dying session is already protected by the push after every chunk.
- **Chunk review.** After writing each chunk, the agent rereads it cold against the checklist in C2 and the earlier blueprint rules, rewrites any beat that is plain or safe, and only then marks it `reviewed` and moves on. Log in FINDINGS.md what the review changed.
- **Whole-lesson pass.** After the last chunk, assemble the full blueprint and read it end to end for rhythm across chunks: variety of moves, no repeated pattern, a rising and falling energy curve with real peaks, callbacks working, transitions between chunks included. Fix and push.
- Acceptance: the gate fails if the lesson has no chunk files, if any chunk is not `reviewed`, if `BLUEPRINT.md` is not assembled from the chunk files (hash check), or if the chunk commits were not pushed one at a time (commit history shows one commit per chunk).

### C2. Re-imagine motion from scratch (nothing limited)
First, do a short, honest teardown of why motion feels weak: look at the latest proof lessons from round 5 and the motion library, write what feels weak in plain words (flat easing, same few moves repeated, everything arriving the same way, no anticipation, no follow-through, no overlap, little depth, camera too timid, too little variety, SFX not matched to motion), and push it as `docs/MOTION_TEARDOWN.md`.

Then rebuild the motion vocabulary. Read `reference/motion-skills/` and `reference/` in full again, plus any further sources you can fetch that are free and reputable (animation principles, motion design for explainers, kinetic typography, 3D motion), and write a **new motion language** into `docs/MOTION_LANGUAGE.md` and the code library. It must include, with a working, previewed implementation for each:
- the classic principles done properly: anticipation, squash and stretch, overshoot and settle, follow-through, overlapping action, arcs, staging, exaggeration, secondary motion;
- a large range of entrances, emphases and exits per element type (text, equations, shapes, graphs, 3D objects, labels), drawn from a catalogue of at least 40 distinct, named moves; no element type may have fewer than 6 entrance moves and 6 exit moves;
- camera language: push-in, pull-out, whip pan, parallax drift, orbit, dolly zoom, rack focus, handheld micro-drift, punch-in on a key word, match-cut zooms, "zoom into the curve until it looks straight";
- depth: layered parallax, real 3D where it explains, soft shadows, perspective, depth of field;
- kinetic typography for key words and definitions;
- impact and rhythm: subtle impact shake, hit-stops, beat-matched emphasis, motion timed to the narration and the music;
- a **variety rule**: no move is used more than twice in a lesson unless it is a deliberate motif, and consecutive beats may not share the same entrance.
Every move has a `docs/MOTION_LANGUAGE.md` entry: name, feel, when to use it, parameters, and a preview clip path. Build a **motion showcase reel** (MP4 on a Release) demonstrating the whole vocabulary.

Teaching safeguards remain: working text and equations stay steady and readable, sync and length rules still win, and nothing may reduce legibility. Within those, nothing is limited.

### C3. Plan everything: transitions, elements, motion, animation, SFX
Extend the beat template in `docs/BLUEPRINT_GUIDE.md` and the blueprint JSON schema so that every beat, and every boundary between beats and chunks, is planned in full. Each beat must state:
- **Elements on screen:** every element present, its position, size, layer and depth, its entry and exit move (named from the motion language), and what leaves screen and when; the whole frame composition at the beat start and end, written clearly enough that someone could storyboard it;
- **Motion and animation:** each element's motion, the camera move, the easing and timing feel, secondary motion, and how it relates to the narration words (trigger word per visual);
- **Transition in and out:** a named transition for every boundary, chosen for a reason (what idea does it carry from one moment to the next?), not a default cut or fade. Provide a transition catalogue of at least 25 distinct transitions in the library (match-cuts, wipes made from lesson shapes, camera whip, object-to-object morph, zoom-through, page turn, ink-bleed, 3D flip, parallax slide, and so on), each documented, and use a variety across the lesson;
- **SFX plan:** every sound cue with its exact trigger (word or frame), type, layer and level relative to the voice (earlier mix rules stand), plus how SFX match the motion (whoosh on a whip pan, tick on each stroke, thud on an impact); no silent motion unless silence is chosen on purpose, and noted;
- **Music plan per chunk:** swells, ducks, drops and key changes tied to the emotional arc.
The "imagination rule" from round 5 applies to all of this, harder: write the best, boldest, most beautiful version, never the easy one, and never write "simple", "static for now" or "keep minimal". If you notice self-limiting, stop and write the ambitious version.

Update the gate: a beat missing elements, motion, transition or SFX plan fails; a beat whose transition is "cut" or "fade" without a written reason fails; the lesson fails if the transition variety or move variety rule is broken.

### C4. Premium-fidelity build discipline
Keep round 5's "no excuses" build rule and add:
- Build chunk by chunk to match the chunk blueprint: finish, verify and push a chunk (stills and a rendered preview clip of that chunk, saved under `reports/<slug>/chunks/`) before starting the next. Log the preview in FINDINGS.md.
- After each chunk preview, compare it against its chunk blueprint and list any beat that looks weaker than written, then fix it before moving on.
- Before the final render, assemble all chunk previews into a full contact sheet and read the whole lesson once for rhythm and energy; fix anything flat.
- If a beat truly cannot be built after real attempts, the deviation rules from round 5 still apply (logged with attempts and reasons, with the substitution budget).

### C5. Docs and site prompt
- Update `docs/START_HERE.md` so the lesson procedure is: read docs, plan chunks, write blueprint chunk by chunk (each reviewed and pushed), assemble, build chunk by chunk, gate, render. Update `docs/BLUEPRINT_GUIDE.md`, `docs/VIDEO_CRAFT_GUIDE.md`, `docs/LIBRARY.md`, `docs/QUALITY_GATE.md` and `docs/SKILLS_DIGEST.md`, and add `docs/MOTION_LANGUAGE.md` and `docs/TRANSITIONS.md`. Add all new docs to each lesson's `STATE.json` `docs_read` list (the gate checks presence and content hash).
- Update the SaltyLessons site's generated prompt so it tells the lesson agent, in plain words: read `docs/START_HERE.md` first; plan the lesson in chunks; write the blueprint one chunk at a time, pushing after each; plan elements, motion, transitions and SFX for every beat; never hold back or go fast at the planning stage; then build chunk by chunk exactly as planned. Keep the four-field form unchanged (token, content box, level, teaser toggle). Deploy to Cloudflare Pages and verify that the generated prompt contains the new instructions and that the token still persists and inserts.
- The teaser follows the same chunked blueprint process in miniature.

### C6. Prove it
Make two new lessons on different subjects and levels, each through the full pipeline (chunked blueprint, review, chunk-by-chunk build, gate, MP4 to a GitHub Release). For the first, deliberately simulate a dead agent: stop partway through the blueprint, then resume from a cold start following only the repo, and log whether the resume worked. Fix the process if it did not. No visuals reused from earlier lessons. In each lesson's report, state honestly which beats fell short of their blueprint.

## WHERE TO BUILD AND TEST
- If you run in Google AI Studio: do the iterative building, testing and checking in your own sandbox (it is faster). Do not trigger Victor's GitHub Actions for every test. Document findings as you go and commit and push source and notes very often with the PAT. Only checkpoint and final renders run on GitHub Actions. The repo is private, so Actions minutes are limited; spend them on real renders.
- Any other agent: use GitHub Actions throughout (commit, trigger, poll, read logs).
- Follow the paragraph that matches where you are actually running.

## WHEN YOU ARE STUCK
1. If you cannot do something in your own sandbox (blocked network, missing tool, no GPU, a heavy render), do it on GitHub Actions: commit a workflow plus a script, trigger it with `workflow_dispatch` through the REST API using the PAT, poll the run, read logs and artifacts, and write a summary to `reports/<run-id>.md`. The workflow runs only this repo's own build, test or data-fetch scripts, never a generic remote shell. Pin tool versions, set a timeout, never print secrets, create no Releases or tags unless the task says so. Log in FINDINGS.md what you moved and why.
2. If your normal GitHub method fails, use in order: `git` over HTTPS in the shell with the PAT given through an environment variable and a credential helper or `GIT_ASKPASS` (never in the remote URL or any file); the `gh` CLI with `GH_TOKEN`; plain `curl` to the GitHub REST API. First check access with a harmless read (`GET /repos/motionssalt/saltylessons`) and log the status code. On 401/403/404 report the exact status and the missing permission, and keep doing work that does not need GitHub. Write the working method into FINDINGS.md. If github.com is blocked entirely, stop and report instead of hunting for proxies.

## OUT OF SCOPE
Uploading, thumbnails and publishing (Zernio); any site redesign beyond the generated-prompt text; any UI refinement pass; changing the two signature voices; changing earlier rounds' rules except where this round says so.

## DONE WHEN
All items C1 to C6 are `done` and verified, docs and gate updated, site redeployed, two proof lessons released as MP4s, motion showcase reel released. Final short report:
- items finished, one line each, and for any bug fixed, one line of root cause;
- the dead-agent resume test result;
- the two proof lessons' and the showcase reel's release links, with chunk counts, beat counts and substitution counts;
- links to `docs/MOTION_TEARDOWN.md`, `docs/MOTION_LANGUAGE.md` and `docs/TRANSITIONS.md`;
- the live site address and confirmation the generated prompt includes the new instructions;
- render minutes used, and any weak spots you still see.
