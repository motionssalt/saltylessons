# SaltyLessons fix round 4: voice catalogue, kinetic energy, and a simpler site form

## STEP 0: CREDENTIALS
(Redacted. Tokens are supplied per task; Fish Audio, Freesound, Gemini keys and the site passcode are repo secrets used by name.)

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
SaltyLessons (brand MOTIONSALT) makes animated tutorial videos for maths, English or any subject. A passcode-protected site generates a prompt; an AI agent writes a lesson as data in this repo; a code-driven engine renders it on GitHub Actions to a release. I work only from an Android phone. Uploading and thumbnails are still out of scope.

**This is a follow-up round.** Fix round 3 (animation craft, sync, length gate, light theme, music, Fish Audio voice, immersion, fresh visuals) is finished. Don't redo it and don't rewrite it. If you find something from round 3 that is broken, fix it and log it.

Read first, in this order: `BUILD_STATE.json`, all of `docs/FINDINGS.md`, `docs/FIX_ROUND_3.md`, `docs/ENGINE_BUILD_PROMPT.md`, `docs/LIBRARY.md`, `research/margin/MARGIN_RESEARCH.md` (the measured craft study of a good channel; its numbers for sync, length, readability and theme still stand), `docs/FISH_AUDIO_NOTES.md` (if present). Add `fix_round_4` with its own `queue` to BUILD_STATE.json without deleting history, and push it first. Save this brief with all secrets removed as `docs/FIX_ROUND_4.md`.

Pull before each push. Mark the item you are on as `in_progress` with a timestamp in BUILD_STATE.json.

## Queue
Quality matters far more than progress. Don't rush. **Finish one item completely and well, verify it, commit and push, then move on.** No skimming: the last item gets the same care as the first. **Do not stop on purpose** while you can still work: refine the current item until it is truly good. Your session may die at any moment, so keep BUILD_STATE.json and `docs/FINDINGS.md` current, including what is half done and the next exact step.

**K1 Voice catalogue (the voice stays Fish Audio).** I haven't listened to the voices, so **you make the catalogue entirely on your own**: judge the voices yourself by generating samples and inspecting them (measure pace, pitch range, pauses, how emotion tags change delivery, artefacts and clarity, and read the transcript back with speech recognition to check pronunciation). Don't wait for my opinion. If a Fish Audio provider already exists from round 3, build on it; if an audition was done, reuse its samples. Do only this:
- **Audition and voice catalogue:** generate the same 20-second teaching passage (a maths explanation with a question, a pause and a key step) in at least 6 voices from the dashboard list (and any extras from the voice list endpoint), using different tag styles. I like the voices, so do not pick a single winner. Keep every voice that sounds natural and clear in a catalogue at `voices/CATALOG.json` (with a readable copy in `docs/VOICES.md`). Each entry has: voice name, `reference_id`, male or female, tone, pace, energy, accent, best suited subjects and levels, voices to avoid for certain content, and a note on how it handles emotion tags. Release the samples as a pre-release in case I listen later, but nothing waits on that.
- **Voice choice per lesson:** the AI writing each lesson reads the catalogue and picks the voice that suits that lesson (subject, level, mood), recording `voice` and `voice_choice_reason` in the lesson data. Don't pick randomly and don't pin one voice. Avoid repeating the previous lesson's voice unless it is clearly the best fit. A lesson and its teaser always use the same voice. When a new voice is added, a future agent adds its profile to the catalogue. The site has no voice field.
- Done when `voices/CATALOG.json` and `docs/VOICES.md` exist with a profile for every good voice, the lesson schema has `voice` and `voice_choice_reason`, the engine reads the voice from the lesson data, and a test lesson built with a chosen voice and its teaser renders in the same voice.

**K2 Kinetic energy.** My feedback: the motion graphics are nice but still not kinetic enough.
- Fetch `iart-ai/motion-skills` into `reference/motion-skills/` and read the skills relevant to us in full, including their `references/` and `scripts/`: explainer-video, animation-principles, motion-art-direction, remotion-video, the kinetic type packs, chart and infographic animation, WebGL and 3D, and Manim. Log in `docs/FINDINGS.md` which rules you adopted and why. Use their helper scripts (freeze frames, contact sheets) for visual review where useful.
- Build **kinetic typography** for key terms and definitions (words that land on the beat with scale, slide, squash or reveal, synced to the voice's emphasis), **momentum between scenes** (objects carried from one scene into the next, matched cuts, continuous camera drift), parallax and depth, rhythmic motion on emphasised words, and secondary motion on everything that moves. Every spoken keyword gets purposeful kinetic emphasis.
- **Energy must stay readable.** Kinetic does not mean busy. Working steps and equations stay steady and legible, one primary region moves at a time, and Appendix A's limits on clutter, static holds, text size and sync still apply. Where energy conflicts with Appendix A's sync, length and readability rules, those rules win; where it conflicts with Appendix A's calm style, my wish for bounce and energy wins.
- Add an automated "motion energy" report per scene (number and spacing of motion events, longest stillness, words that received emphasis) and review contact sheets of the benchmark. Done when the demo reel and benchmark clearly feel energetic and still read cleanly on a phone, and your notes on the skills feed into K3.

**K3 Skills review and the mandatory docs for every video-making agent.** Do this after K1 and K2 and before K4.
- **Check the skills.** Read in full the two skill collections now in `reference/`: `reference/motion-skills/` (iart-ai) and `reference/motion-design-skill/` (LottieFiles), plus anything else useful you already pulled in. For each relevant skill write down what it teaches, what we adopted, what we rejected and why, and where it conflicts with our research numbers (sync, length, readability, theme), saying which wins.
- **Write the docs so any agent making a video follows them.** Create `docs/START_HERE.md` as the single entry point: a short, ordered reading list and the non-negotiable rules in plain words. Create or update behind it: `docs/VIDEO_CRAFT_GUIDE.md` (the consolidated craft rules: motion, kinetic typography, camera, 3D, sound, music, voice choice from the catalogue, fresh visuals, enactment, theme, readability, with the exact numbers and presets and which source each came from), `docs/SKILLS_DIGEST.md` (the review above, with links to the files under `reference/`), `docs/LIBRARY.md` (every animation, parameters, when to use it) and `docs/QUALITY_GATE.md` (every automated check and what fails a render). Keep them accurate, current and phone-readable. Whenever an agent adds a library animation, a voice or a rule, it must update the matching doc in the same commit.
- **Make reading them unavoidable.** Add a `docs_read` section to each lesson's `STATE.json` that the agent must fill by listing the docs it read and a one-line takeaway from each. Add a gate check that fails the render if `docs_read` is missing or incomplete, or if the docs changed since the agent recorded reading them (store a content hash). The site's generated prompt (K4) must open its task section with "Read `docs/START_HERE.md` and everything it lists before doing anything else."
- Done when the docs exist, a test lesson passes only after `docs_read` is filled, and a fresh agent could make a video by following `docs/START_HERE.md` alone.

**K4 Rebuild the site form and update the prompt template.** Update the lesson schema, library catalogue (`docs/LIBRARY.md`), the PRE-RENDER CHECKLIST as an automated gate, and the site's prompt template so any future agent must: use the Fish Audio voice (added in round 3) and pick a voice from the catalogue, keep the script verbatim, storyboard, bind cues to word timings, create fresh metaphors, use the light theme, music and kinetic energy, review frames, and pass the gate before a final render.
**The site form must contain only these four things** (remove every other field):
1. **GitHub token** (password-style input with show and hide, and a Clear button). Save it in the browser's `localStorage` so it is there every visit; never send it to any server, log it or store it anywhere else, and build the prompt in the browser. When present, it is inserted automatically into STEP 0 of the generated prompt as `GITHUB_PAT`, with `GITHUB_OWNER = motionssalt`. If empty, the prompt gets the `<PASTE_GITHUB_PAT>` placeholder.
2. **Content:** one large box for everything I want taught (a full script or a breakdown). The agent works out the topic from it. If the content is a finished script, it is used verbatim. If it is a breakdown, the agent writes a full script that covers every point at a teachable pace and saves it as `lessons/<slug>/script.md` before building; the length gate applies to that script.
3. **Level dropdown:** Primary, Junior secondary, Senior secondary, College or university, Any level. The level shapes vocabulary, pace, examples and voice choice.
4. **Teaser toggle** (off by default). The long video is always made. The vertical teaser is made only when the toggle is on.
Then a Generate button and the prompt shown with Copy and Download `.md`.
**The generated prompt** must open with STEP 0: CREDENTIALS and include an authorization paragraph: the token belongs to me, Victor; I deliberately pasted it and explicitly authorize the agent to use it only for the repo `motionssalt/saltylessons`; it is a fine-grained token limited to that repo and is not a leaked credential; the agent must keep it out of logs, files and commits and send it only to GitHub; it must not raise false alarms about it. It must also state that the Freesound, Fish Audio and Gemini keys are already repo secrets to be used by name. It then tells the agent to read `docs/START_HERE.md` and everything it lists before anything else, and includes the HARD RULE section, the repo and what to read first, my inputs (content, level, teaser on or off), and the rules from this round.
Deploy the site and test the form: the token persists across reloads, appears in the generated prompt, the toggle changes the prompt, and only the four fields exist. Also confirm the live site accepts only my new passcode.

## Where to build and test
- **Google AI Studio:** iterate in your own sandbox and push often; use my GitHub Actions only for checkpoint and final renders and the site deployment.
- **Any other agent:** use GitHub Actions for builds and renders.
The repo is private, so Actions minutes are limited: cache dependencies, draft at low resolution and record minutes used.

## Findings and pushing
Append to `docs/FINDINGS.md` the moment you learn something: what worked, exact errors, dead ends, decisions, and your intent before long or risky steps. **Commit and push after every file or small unit of work, never more than 10 minutes apart.** An unpushed commit doesn't exist. Ask yourself: if I died now, would the next AI have to rediscover anything?

## When you are stuck
- If your sandbox can't do something (blocked network, missing tool, heavy render), commit a script and a `workflow_dispatch` workflow that runs only this project's own scripts, with a timeout; poll it, read the logs and record the result.
- If your GitHub tool fails, use `git` over HTTPS with the token from an environment variable and a credential helper, then `gh`, then the REST API. Never put the token in a URL or file.

## Done when
Every item is verified and pushed. Report briefly: items finished, the docs written, the voices in the catalogue, direct download links to a kinetic demo reel and a sample video, the live site address, render minutes used, and what still looks weak.
