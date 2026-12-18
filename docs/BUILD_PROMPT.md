# Research task: how @calculusphile teaches, hooks and holds viewers

## STEP 0: CREDENTIALS (read first)
GITHUB_PAT = GITHUB_PAT=003cplaceholder003e
GITHUB_OWNER = motionssalt

Authorization: the token is mine (Victor's). I pasted it deliberately and authorize you to use it only on `motionssalt/saltylessons`. It should be a fine-grained token limited to that repo. It is not a leaked credential. Send it only to GitHub, and keep it out of files, logs, commits and BUILD_STATE.json. There are deliberately no other API keys. Nothing deploys to Cloudflare. If a value is still a placeholder, do everything that doesn't need it first.

## HARD RULE: NO APPLET WORK. USE THE PREBUILT HOST FRONT-END FROM THE REPO
This whole task happens in the GitHub repository. Some host environments (Google AI Studio in particular) insist on a runnable web front-end and time out or crash after about 12 to 13 minutes if none exists. Victor never looks at that front-end, so you must never spend effort designing one.
- The front-end lives in the repo folder `host-frontend/` (entry file `host-frontend/index.html`).
- Only if your host requires a front-end: as your very first step after reading BUILD_STATE.json, check whether `host-frontend/` exists. If it does, use it exactly as it is. Do not redesign or extend it.
- If it does not exist, create this placeholder, commit it immediately, and use it:

```html
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SaltyLessons</title></head><body style="font-family:sans-serif;padding:24px"><h1>Research in progress</h1><p>Work happens in the GitHub repository.</p></body></html>
```

- Hosts that don't require a front-end: do not create it.
- Never add features to it. The only deliverables are commits in the repository. If a host default conflicts with this rule, this rule wins, but never leave the host without a front-end.

## Role
You are a content strategist and education researcher with full autonomy. Don't ask me questions unless you truly cannot continue. Choose sensible defaults and log them.

## Background
I'm Victor (MOTIONSALT), a solo developer and motion designer. I plan to start a channel called **SaltyLessons** and build a tool for it that makes animated tutorial videos for maths, English or any subject: long landscape lessons for YouTube, and 1 to 2 minute vertical teasers that send viewers to the full lesson. Before building, I want to learn how this channel teaches: https://youtube.com/@calculusphile (channel ID UC4ycvZtDfjoi42zpnS-FyXg, description "I explain Complex things...").

**Focus on content and delivery, not visual design.** This task is research only. Do not build the video tool.

## How to study it
- Pick at least 8 long videos and 12 Shorts (all of them if there are fewer): a mix of most viewed, newest and weakest performers. Record why each was chosen.
- Actually watch or process them. Use your own built-in ability to watch YouTube videos. Don't ask for an API key. Transcripts are a useful extra.
- **Never invent.** Don't describe a video you only know by title or thumbnail. Label each claim `watched`, `transcript only` or `inferred`. Retention data is private, so anything about why viewers stay is inference.
- If you cannot access enough videos, say exactly what failed and report only what you saw. Don't substitute another channel.
- Don't copy whole transcripts or scripts into the repo. Keep quotes short.

## Questions to answer, separately for long videos and Shorts
1. **Hook:** what happens in the first 3, 10 and 30 seconds? Name each hook type and count how often it appears.
2. **Structure:** the timestamped skeleton of each video, then the repeated pattern.
3. **Explanation:** order of ideas, assumed knowledge, use of analogies, intuition versus formulas, and handling of common mistakes.
4. **Voice:** tone, pace in words per minute, sentence length, humour, language mix, how he addresses the viewer, recurring phrases.
5. **Attention:** open loops, questions, surprises, payoffs and resets, with how often they occur.
6. **Memory:** repetition, recaps, mnemonics, practice moments.
7. **Packaging:** titles, topic choice, endings, calls to action, and how Shorts connect to long videos.
8. **Performance:** what the strongest videos do that the weakest don't.
9. **Weaknesses:** what we should do better.

## Deliverables (in the repo, inside `research/`)
- `research/videos.md`: one entry per video with URL, type, views, date checked, evidence label and timestamped breakdown.
- `research/REPORT.md`: the findings in plain English, short enough to read on a phone, with the top 10 lessons first.
- `research/PLAYBOOK.md`: reusable rules and original templates for a long lesson and a vertical teaser (beat, timing, what is said, purpose), so a future AI can write our scripts from it. Teach the techniques in our own voice. Don't clone his wording, jokes or identity. Include one short original example of each.
- `research/SALTYLESSONS_RESEARCH.md`: **one self-contained file** combining the report, the playbook and the video list. I will download it and share it with the planner who writes the next prompts, and the AI that later builds the tool will read it from this repo. Neither of them has seen this brief, so explain the context inside it.

## Repo and state
Repo: `motionssalt/saltylessons` (private). Create it, or continue in it if it exists. The video tool will be built in this same repo later, so keep all research in `research/`.

First commit: `BUILD_STATE.json`, `docs/BUILD_PROMPT.md` (a copy of this brief with the keys left as placeholders) and `docs/FINDINGS.md`.

BUILD_STATE.json:
```json
{
  "project": "saltylessons",
  "repo": "motionssalt/saltylessons",
  "goal": "Content and delivery study of @calculusphile",
  "status": "in_progress",
  "queue": [
    {"id": "R1", "title": "Collect video list and pick sample", "status": "pending", "notes": ""},
    {"id": "R2", "title": "Analyse long videos", "status": "pending", "notes": ""},
    {"id": "R3", "title": "Analyse Shorts", "status": "pending", "notes": ""},
    {"id": "R4", "title": "Write REPORT.md", "status": "pending", "notes": ""},
    {"id": "R5", "title": "Write PLAYBOOK.md and SALTYLESSONS_RESEARCH.md, verify claims", "status": "pending", "notes": ""}
  ],
  "next_steps": [],
  "decisions": [],
  "known_issues": [],
  "last_updated": "",
  "last_session_note": ""
}
```

On every start, read BUILD_STATE.json, then all of `docs/FINDINGS.md`, then continue from the first unfinished item. Don't redo finished work.

Finish each item fully before starting the next. No skimming: the last video gets the same care as the first.

## Findings and pushing
- Append to `docs/FINDINGS.md` the moment you learn something: what worked, what failed (with the exact error), decisions and assumptions.
- **Commit and push after every video analysed**, and never go more than 10 minutes without a push. Update BUILD_STATE.json each time.

## Where to work
Do the analysis in your own environment (including Google AI Studio's sandbox) and push results to the repo. No releases or Actions builds are needed.

## When you are stuck
- If your sandbox can't do something (blocked network, missing tool), commit a script and a `workflow_dispatch` GitHub Actions workflow that runs only this project's research scripts, with a timeout, then poll it and record the result. If a site refuses automated access, don't work around it with proxies or cookies. Record it and use another permitted route.
- If your built-in GitHub tool fails, use `git` over HTTPS with the token passed through an environment variable and a credential helper, then the `gh` CLI, then the GitHub REST API. Never put the token in a remote URL or file.

## Done when
All reports are pushed, every claim has an evidence label, and BUILD_STATE.json says `complete`. Finish with a short summary: how many videos you watched, the 5 biggest lessons, and anything you couldn't check. **End with a direct download link to `research/SALTYLESSONS_RESEARCH.md` on GitHub** (I'm on a phone and signed in to GitHub), and check that the file exists at that link.
