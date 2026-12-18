# SaltyLessons: build the lesson video engine and the prompt site

## STEP 0: CREDENTIALS (read first)
```
GITHUB_OWNER = motionssalt
GITHUB_PAT = <PASTE_GITHUB_PAT>
CLOUDFLARE_API_TOKEN  = <PASTE_CLOUDFLARE_API_TOKEN>
CLOUDFLARE_ACCOUNT_ID = <CLOUDFLARE_ACCOUNT_ID>
FREESOUND_API_KEY = <PASTE_FREESOUND_API_KEY>
SITE_PASSCODE = <CHOOSE_A_LONG_PASSCODE>
```
Authorization: these belong to me, Victor. I pasted them deliberately and authorize you to use them only for this project: the repo `motionssalt/saltylessons`, one Cloudflare Pages project, and Freesound downloads. The GitHub token should be fine-grained and limited to that repo (Contents, Workflows, Actions, Secrets). These are not leaked credentials. Never write any value into files, logs, commits, state or the site's client code. Store them as GitHub Actions secrets or Cloudflare secrets; BUILD_STATE.json records names only. If one is still a placeholder, finish everything that doesn't need it first.

## HARD RULE: NO APPLET WORK. USE THE PREBUILT HOST FRONT-END FROM THE REPO
This whole task happens in the GitHub repository. Some host environments (Google AI Studio in particular) insist on a runnable web front-end and time out or crash after about 12 to 13 minutes if none exists. Victor never looks at that front-end, so you must never spend effort designing one.
- The front-end lives in the repo folder `host-frontend/` (entry file `host-frontend/index.html`).
- Only if your host requires a front-end (for example Google AI Studio): as your very first step after reading BUILD_STATE.json, check whether `host-frontend/` exists. If it does, pull it and use it exactly as it is. Do not redesign, extend or improve it.
- If it does not exist, create this placeholder, commit it immediately, and use it:

```html
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SaltyLessons</title></head><body style="font-family:sans-serif;padding:24px"><h1>Build in progress</h1><p>Work happens in the GitHub repository.</p></body></html>
```

- Hosts that don't require a front-end: do nothing here.
- Never add features to it or use it to preview the work. The SaltyLessons website you are asked to build is a separate real product in `site/`; build only that.
- If a host default conflicts with this rule, this rule wins, but never leave the host without a front-end.

## 1. Role and autonomy
You are the builder, with full autonomy over implementation. Don't ask me questions unless the work truly cannot continue: pick a sensible default, log it in `decisions`, and carry on.

## 2. Background
I'm Victor (MOTIONSALT), a solo developer and motion designer in Nigeria, working only from an Android phone. SaltyLessons makes animated tutorial videos for maths, English or any subject: writing and working drawn stroke by stroke on a dark board, with narration, diagrams and motion graphics, in the spirit of The Organic Chemistry Tutor but far more visual. I'll use it to learn and to teach, including college students.

How it must work:
1. I open the SaltyLessons website on my phone and enter my passcode.
2. I type the full breakdown of what I want taught and pick options.
3. The site generates a prompt. I copy it or download it as `.md`.
4. I give it to an AI agent, which writes the lesson in this repo and renders the video with GitHub Actions.
5. I download the finished MP4 from GitHub.

**This phase is testing: prove that the site works and videos get made.**

## 3. Facts to build on
- The repo `motionssalt/saltylessons` already exists. Continue in it. It holds a teaching study of a reference channel: read `research/SALTYLESSONS_RESEARCH.md`, `research/PLAYBOOK.md` and `research/REPORT.md` first. Its `BUILD_STATE.json` belongs to the finished research task: keep that history under a `research` key and add this build alongside it. `tests/validate_research.py` checks the old shape, so update or scope it so it still passes.
- The study is one small channel (best sampled video about 9.5K views). Use it as scripting guidance, not as a ceiling.
- Don't copy that creator's scripts, wording or identity.

## 4. Stack (change only with a logged reason)
- **Video:** Remotion (React), rendered on GitHub Actions, checking that its licence still covers an individual creator.
- **Maths:** typeset properly (for example KaTeX or MathJax to SVG paths) so it can be drawn stroke by stroke. Words should look handwritten, ideally with single-line stroke paths, not an outline traced then filled.
- **Voice:** Edge TTS (free), using its word or sentence timings to drive the animation. It is unofficial and may fail on CI, so keep the voice layer swappable and provide a free local fallback such as Kokoro. Log which one ran.
- **SFX:** Freesound API, **CC0 sounds only**. Download a curated set once, commit it with a manifest (id, URL, licence), and never fetch at render time.
- **Site:** Cloudflare Pages in `site/`, mobile first. Check the passcode on the server (Pages Function and secret with a signed cookie), not only in browser JavaScript.
- No LLM or ChatGPT API key anywhere. The agent writes the lesson; the site only fills a prompt template.
- Free tiers only. The repo stays private, so Actions minutes are limited: cache dependencies, render drafts at low resolution, render finals only when checks pass, and record minutes used per render.

## 5. The video engine
Lessons are data (for example `lessons/<slug>/lesson.json`: scenes, narration, on-screen actions, sounds), validated against a schema and rendered by the engine. Timing comes from the real audio, so writing and voice stay in sync.

**Animation library.** Every animation is a reusable, documented component with a catalogue (`docs/LIBRARY.md`: name, parameters, when to use it) and a demo render. Start with at least: stroke writing; equation solving line by line with terms moving between lines; cancel and cross out; circle, underline, highlight, arrow and pointer; number line; graph plotting; geometry drawing; sentence diagramming and word swapping; 2D story scenes (car moving from place to place, people, money, clock, simple objects); "your turn" countdown; recap card; transitions. When a lesson needs something new, the agent builds it once, adds it to the library and reuses it later.

**Template for long videos:** hook (puzzle or common mistake), obstacle, promise, familiar example, central idea shown visually, formal working, another application, recap, "your turn", bridge to a next lesson.

**Formats.** Long: 1920x1080, length set by the content. Teaser: 1080x1920, 60 to 120 seconds, with its **own script and layout** (hook, one complete win, "full lesson on YouTube"), not a crop.

**Quality rules.** The video must look intentional, never rushed.
- Dark near-black navy board, white writing, two or three accent colours that always mean the same thing. Consistent type, spacing and safe margins.
- One idea per screen. Nothing overlaps, clips or sits off screen. Text is readable on a phone.
- Show it before formalising it. Use diagrams and story scenes wherever they explain better than symbols.
- Bouncy spring motion for objects, labels and answers; working steps stay steady.
- Subtle impact shake only for reveals and mistakes.
- SFX for writing, stroking, pop, whoosh, hit, correct and wrong, mixed well under the voice. Writing sounds start and stop with the stroke.
- Narration sounds like a person teaching: short sentences, asks the viewer questions, resets attention when the idea changes.
- No mascot.

**Quality gate before any final render:** verify every calculation and factual claim independently (compute the maths in code where possible); run automated checks for overflow, overlap and missing assets; extract frames from a draft render, look at them, and fix what is wrong; check audio levels and sync.

## 6. The site
Passcode screen, then a form: topic, full breakdown of what to teach, audience level, long video, teaser or both, target length, extra notes. It then shows the generated prompt with Copy and Download `.md`. Clean and dark, comfortable on a phone. No uploading features.

The **generated prompt** is the heart of the product. It must be self-contained for an AI that knows nothing: a STEP 0 block with `<PASTE_GITHUB_PAT>` (never a real key), the HARD RULE section above, the repo, what to read first (research files, library, schema), my inputs, the teaching and quality rules, the quality gate, how to add library animations, how to trigger and watch the render, where the result appears, a per-lesson `lessons/<slug>/STATE.json` plus findings notes so another agent can resume after a crash, frequent commit and push, and a final reply with a direct download link. Keep the template in one file in the repo so it can be improved.

**Rendering:** a `workflow_dispatch` workflow takes the lesson slug and format and publishes the MP4s (and `.srt` captions) to a new, uniquely tagged GitHub Release. Never overwrite old releases.

## 7. Out of scope (later phases)
Uploading or publishing anywhere (including Zernio), thumbnails, Android app, mascot, light theme, accounts for other users. Keep the structure ready for thumbnails and publishing, but build neither.

## 8. State, findings and pushing
- Read `BUILD_STATE.json` first, then `docs/FINDINGS.md` in full, then continue from the first unfinished item. Never redo finished work.
- Save a copy of this brief as `docs/ENGINE_BUILD_PROMPT.md` with placeholders instead of values.
- Add to BUILD_STATE.json an `engine_build` section: `status`, `queue` (id, title, status, notes), `completed`, `next_steps`, `decisions`, `known_issues`, `deployment` (urls, release tags, secret names), `last_updated`, `last_session_note`.
- Append to `docs/FINDINGS.md` the moment you learn something: what worked, exact errors, dead ends, decisions. Write your intent before long or risky steps.
- **Commit and push after every file or small unit of work, never more than 10 minutes without a push.** An unpushed commit doesn't exist. Ask yourself: if I died now, would the next AI have to rediscover anything?

## 9. Queue
Finish each item completely and verify it before starting the next. No skimming: the last item gets the same care as the first.

- **E1 Foundation:** state files, project scaffold, render workflow. Done when a 10-second test video renders on Actions and lands in a release.
- **E2 Core board:** theme, stroke writing, maths drawing, layout safety. Done when a worked equation draws cleanly in both formats.
- **E3 Voice and sound:** TTS with timings, SFX set, mix, captions. Done when writing matches the voice and sounds are clear but quiet.
- **E4 Library and schema:** all starting components, catalogue, demo render. Done when each appears correctly in the demo.
- **E5 Proof lessons:** (a) maths, "Why does a negative times a negative make a positive?", long plus teaser; (b) English, "Your, you're: the mistake and the fix", a shorter lesson. Done when all pass the quality gate and are released.
- **E6 Site:** deployed with server-side passcode. Done when the live site rejects a wrong passcode and produces a complete prompt.
- **E7 End-to-end test:** generate a prompt for a new topic with the site's template, then follow only that prompt and the repo to make the video. Fix whatever the prompt left unclear.

## Where to build and test
- **Google AI Studio:** iterate in your own sandbox, push often with the token, and use my GitHub Actions only for checkpoint and final renders and releases (and to prove the workflow works).
- **Any other agent:** use GitHub Actions for builds, tests and renders.

## When you are stuck
- If your sandbox can't do something (blocked network, missing tool, heavy render), commit a script and a `workflow_dispatch` workflow that runs only this project's build, test or asset scripts, with a timeout; poll it, read the logs, record the result.
- If your built-in GitHub tool fails, use `git` over HTTPS with the token from an environment variable and a credential helper, then the `gh` CLI, then the REST API. Never put the token in a remote URL or file. On 401, 403 or 404, report the status and the likely missing permission.

## Done when
All queue items are verified and pushed and BUILD_STATE.json says complete. Report briefly: the live site URL, direct download links to each video, what you checked, render minutes used, and anything that looks weak and should be improved next.
