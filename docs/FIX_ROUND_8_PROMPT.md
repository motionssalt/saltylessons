# SaltyLessons fix round 8: undo the round 7 motion style, keep the music fix (teaching first)

## STEP 0: CREDENTIALS (read first)
GITHUB_PAT = <REDACTED_GITHUB_PAT>
CLOUDFLARE_API_TOKEN  = <REDACTED_CLOUDFLARE_API_TOKEN>
CLOUDFLARE_ACCOUNT_ID = 
<REDACTED_CLOUDFLARE_ACCOUNT_ID>

Authorization: these credentials belong to Victor (brand MOTIONSALT). He explicitly authorizes you to use them only against the repository `motionssalt/saltylessons` and his own Cloudflare Pages project for the SaltyLessons site. The GitHub token is fine-grained and limited to that repo. Pasting it here was deliberate; it is not a leaked credential. Send it only to GitHub, and Cloudflare values only to Cloudflare.

**The repository is PUBLIC.** Never commit the token or any other secret, key or personal data, never write them into any file, log, state file, workflow output or release, and when you save a copy of this prompt as `docs/FIX_ROUND_8_PROMPT.md`, strip every credential value first and leave only the placeholder names.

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
You have full autonomy. Do not stop to ask Victor anything, including clarification, confirmation or choices, unless the work genuinely cannot continue. When something is ambiguous, pick the most sensible default, proceed, and record it in `decisions`. Do not rush: quality over progress. Finish each item fully before the next.

## BACKGROUND
SaltyLessons (brand MOTIONSALT) makes professional animated **educational** tutorial videos for maths, English or any subject: strokes drawn live, narration (two signature Fish Audio voices), diagrams, 3D when useful, SFX and ambient music. A passcode-protected site generates a self-contained prompt; a stateless AI agent writes the lesson in `motionssalt/saltylessons`; GitHub Actions renders the MP4 to a GitHub Release.

Rounds 1 to 6 built the engine and its rules: voices, length gate, word-level sync, the motion system and kinetic energy, fresh visuals per lesson, mandatory docs (`docs/START_HERE.md`), the quality gate, the expressive blueprint stage (best version imagined first, built exactly), chunked resumable blueprints, the transition rule (transitions only mark real scene changes, never continuations), and the re-imagined motion language.

**Round 7 was a mistake in direction, and Victor has decided to undo it.** In round 7, Victor, inspired by a flashy product-UI motion editor (TikTok @dnyxstudios), had the engine changed so that "anything can happen": a limits audit removed or relaxed the earlier motion rules, backgrounds became dynamic with dim-and-glow focus moments, the palette was replaced by a new "pale" palette from the research, and the editor's 42 recipes were built into the library and written into the blueprint, docs, gate and the site's generated prompt, with two proof lessons and a showcase reel. Victor then realised **this is educational content and should not be flashy.** The motion should support learning: calm, readable, purposeful, synced to the narration, expressive where it helps explain (a real camera zoom when the narration says "zoom in", something bouncing in when it helps), never dazzling or distracting. He wants the previous motion state back.

Round 7 **also contained one genuinely good fix that must stay**: the music bug fix (the ambient background music used to stop or restart at scene changes; round 7 replaced that with one continuous music bed mounted once, with an audio-continuity gate), plus the public-repo secret scan.

## HOW TO WORK
Read `BUILD_STATE.json` (especially the `fix_round_6` and `fix_round_7` sections), `docs/BUILD_PROMPT.md`, `docs/DECISIONS.md`, `docs/FINDINGS.md` (in full), `docs/START_HERE.md` and everything it points to. Add a new section `fix_round_8` with its own `queue` to BUILD_STATE.json (do not replace earlier rounds) and push it as the first commit.

Findings log: `docs/FINDINGS.md` is append-only and timestamped. The moment you learn or decide anything, add an entry, commit and push. Log dead ends, exact errors and exact working commands. Before a risky or long step, push one line saying what you are about to do. Self-check often: "If I died right now, would the next AI have to rediscover anything I know?" If yes, write it down and push first.

Commit and push after every file or small unit of work, never more than about 10 minutes of work without a push. An unpushed commit does not exist. Fix a failed push (pull/rebase, retry) and log the cause. Pull before each push. Mark an item `in_progress` before starting and `done` only after it is verified.

**Never rewrite git history** (the repo is public and others may have it). Undo things with normal commits (reverts or restoring files from an older commit). Never delete earlier GitHub Releases or their assets.

## WHAT TO KEEP AND WHAT TO UNDO

**KEEP (do not touch):**
- The music fix from round 7 (item D1): the single continuous music bed mounted once at the composition root or mixed offline into the master audio, music never owned by a scene; the audio-continuity checks in the gate; `docs/AUDIO_ARCHITECTURE.md`; the audio analysis tests and reports under `reports/audio-bug/`.
- The public-repo secret scan (D8) and `reports/SECRET_SCAN.md`.
- Everything from rounds 1 to 6 (this includes the transition rule and chunked blueprints).
- `research/dnyx/` stays in the repo as an inert reference file only (do not delete it), but nothing in the engine, docs, gate or site prompt may use it as a style source any more.

**UNDO (restore to the state before round 7):**
- D2, the limits audit and every change it made: restore the earlier motion rules, constants, defaults, gate checks and blueprint rules as they were at the end of round 6 (all earlier limits that were removed or relaxed come back). Delete `docs/LIMITS_AUDIT.md` or mark it clearly as rejected.
- D3, dynamic backgrounds and dim-and-glow focus moments: remove the background system, the focus-moment library, the requirement for a background plan or focus moment in every beat, and the gate checks for them. The background goes back to the plain, steady light canvas.
- D4, the new palette: restore the previous palette and theme constants exactly (the light theme from round 3 onward). Delete `docs/PALETTE.md` or mark it rejected.
- D5, the DNYX style integration: remove the 42 recipe components, their docs and previews, the "interface reacts like a physical object" guidance, and the showcase reel's role in the docs (do not delete the Release; just mark it superseded in the docs).
- D6, the docs, gate and site prompt changes that belong to the undone items: restore `docs/START_HERE.md`, `docs/BLUEPRINT_GUIDE.md`, `docs/VIDEO_CRAFT_GUIDE.md`, `docs/LIBRARY.md`, `docs/MOTION_LANGUAGE.md`, `docs/QUALITY_GATE.md` and `docs/SKILLS_DIGEST.md` to their round 6 content **plus** the audio architecture and continuity material from D1. The site's generated prompt goes back to the round 6 wording, **plus** the single instruction that music is one continuous bed mounted once and never mounted inside a scene. The four-field form stays unchanged.
- D7, the two round 7 proof lessons: leave their Releases in place, but mark them in the docs as produced under the rejected style, not reference material for new lessons.

## QUEUE

### E1. Map exactly what round 7 changed
Use `git log` and `git diff` with the `fix_round_7` queue in BUILD_STATE.json to produce `docs/ROUND7_REVERT.md`, a table: every file and code path changed in round 7, which round 7 item it belongs to (D1 to D8), and the decision (keep or undo). Identify the last commit before the first round 7 commit as the **baseline** (record its hash). If a file mixes kept and undone changes (for example the quality gate, the library index, the docs, the audio code), plan the merge by hunk.

### E2. Undo the round 7 motion changes
Using normal commits only, restore every undone item to the baseline behaviour while keeping the music fix, in this order: code and library, gate script and constants, palette and theme, docs, `STATE.json` `docs_read` lists (remove the rejected docs, keep the audio ones), then the site's generated prompt. Resolve mixed files by hand, hunk by hunk, never by blanket checkout of an old file over the music fix. Push after every file.
Acceptance for each undone item: the file or behaviour matches the baseline, apart from the kept music material; record the verification in the item's `notes`.

### E3. Teaching-first guardrail (so this cannot drift again)
Add a short, prominent section to `docs/START_HERE.md`, `docs/VIDEO_CRAFT_GUIDE.md` and `docs/BLUEPRINT_GUIDE.md` titled **"This is educational content"**, in plain words:
- The audience is learning. Motion exists to make the idea clearer: to show a change, enact what the narration says (a real zoom when it says "zoom in"), direct attention, or add a little life.
- Expressive means purposeful and well made, with real depth and polish, not flashy. No effects for their own sake: no heavy glitch or colour-split, no dark dim-and-glow takeovers, no constant background animation, no dense motion competing with working text.
- The background stays a steady, clean canvas. Working text and equations stay steady and readable.
- Everything is judged by one question: does this help the viewer understand or stay with the lesson?
- Earlier rules on sync, length, readability and no-continuation-transitions stand.
Add `docs/DECISIONS.md` entries: the round 7 style experiment was rejected because the content is educational; the dnyx research is kept only as an inert reference; the music fix was kept. Add a gate check that fails if a lesson or the library references the removed round 7 components or the rejected docs (so no later agent quietly reintroduces them), but do not add any new limits on motion beyond the earlier rounds' rules.

### E4. Prove the revert
Re-render one earlier lesson from before round 7 (one of the round 6 proof lessons or earlier) using the reverted engine, compare frame stills with its original Release (same beats at the same timestamps) and confirm the look and motion are equivalent to the baseline; record the comparison in `reports/revert/`. Run the full quality gate on it, including the kept audio-continuity checks, and confirm the music is continuous across scene changes. Then run the site's prompt generator and confirm the generated prompt has the round 6 wording plus the one-continuous-music-bed line, that there are only four fields, and that the token still persists and inserts. Deploy the site to Cloudflare Pages.
If the comparison reveals leftovers of round 7, fix them and repeat.

## WHERE TO BUILD AND TEST
- If you run in Google AI Studio: do the iterative work and testing in your own sandbox (it is faster). Do not trigger Victor's GitHub Actions for every test. Document findings and commit and push very often with the PAT. Only the checkpoint and final renders run on GitHub Actions.
- Any other agent: use GitHub Actions throughout (commit, trigger, poll, read logs).
- Follow the paragraph that matches where you are actually running.

## WHEN YOU ARE STUCK
1. If you cannot do something in your own sandbox (blocked network, missing tool, no GPU, a heavy render), do it on GitHub Actions: commit a workflow plus a script, trigger it with `workflow_dispatch` through the REST API using the PAT, poll the run, read logs and artifacts, and write a summary to `reports/<run-id>.md`. The workflow runs only this repo's own build, test or data-fetch scripts, never a generic remote shell. Pin tool versions, set a timeout, never print secrets, create no Releases or tags unless the task says so. Log in FINDINGS.md what you moved and why.
2. If your normal GitHub method fails, use in order: `git` over HTTPS in the shell with the PAT given through an environment variable and a credential helper or `GIT_ASKPASS` (never in the remote URL or any file); the `gh` CLI with `GH_TOKEN`; plain `curl` to the GitHub REST API. First check access with a harmless read (`GET /repos/motionssalt/saltylessons`) and log the status code. On 401/403/404 report the exact status and the missing permission, and keep doing work that does not need GitHub. Write the working method into FINDINGS.md. If github.com is blocked entirely, stop and report instead of hunting for proxies.

## OUT OF SCOPE
Any new motion or style features, new research, thumbnails and publishing, any UI refinement pass, changing the two signature voices, and anything about the round 7 music fix other than keeping it intact.

## DONE WHEN
E1 to E4 are `done` and verified. Final short report:
- items finished, one line each;
- the baseline commit hash and the list of files restored, with the confirmation that the music fix and secret scan were left intact;
- the comparison result (re-rendered lesson versus its original, with the Release link), and the audio continuity result;
- the live site address and confirmation of the generated prompt's contents;
- anything in round 7 you could not cleanly undo, and why.
