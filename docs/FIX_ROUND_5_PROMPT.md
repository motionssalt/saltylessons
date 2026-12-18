# SaltyLessons fix round 5: imagine the best animation first (blueprint), then build exactly that

## STEP 0: CREDENTIALS (redacted)
GITHUB_PAT = <REDACTED_GITHUB_PAT>
CLOUDFLARE_API_TOKEN = <REDACTED_CLOUDFLARE_API_TOKEN>
CLOUDFLARE_ACCOUNT_ID = <REDACTED_CLOUDFLARE_ACCOUNT_ID>

Authorization: credentials belong to Victor (brand MOTIONSALT) for `motionssalt/saltylessons` and his Cloudflare Pages project for SaltyLessons. Values are stored outside the repo and never written to files, logs, commits, or state.

The Fish Audio, Freesound and Gemini keys and the site passcode are already stored as secrets in the repository. Use them by name only.

## HARD RULE: NO APPLET WORK. USE THE PREBUILT HOST FRONT-END FROM THE REPO
Use `host-frontend/index.html` verbatim when a host requires a front-end. Never redesign, extend or improve it.

## ROLE AND AUTONOMY
Full autonomy. Quality over progress. Finish each item fully before the next.

## BACKGROUND
SaltyLessons (brand MOTIONSALT) makes professional animated tutorial videos for maths, English or any subject: strokes drawn live, narration, diagrams, 3D when useful, SFX and ambient music. Rounds 1 to 4 are finished.

## THE PROBLEM THIS ROUND SOLVES
The agent plans and builds in the same breath, so while it plans it already thinks about how hard something is to animate, and it quietly picks the easy version. It skips the complex things and replaces them with simpler ones, and the beauty of the whole video is sacrificed.

The fix is to separate imagination from implementation:
1. First, imagine and write down the best possible animation for the lesson, with no regard for difficulty.
2. Then build exactly that animation. Complexity is never an excuse to build something lower.

## QUEUE
- **B1.** The Expressive Blueprint stage (new mandatory first stage of every lesson): `lessons/<slug>/BLUEPRINT.md` + machine-readable `lessons/<slug>/blueprint.json` with beat IDs (`B001`, `B002`, ...), narration, emotion/energy, visuals, camera, motion, 3D moments, transitions, sound, sync triggers, wow factor, and complexity rating (planning only, never used to cut). Includes the imagination rule and blueprint-level checks.
- **B2.** The "no excuses" build stage: commit & push blueprint before scene code; build hard beats first if helpful, never silently downgrade; prototype, split, write helpers and add them to the library; only rare truly impossible beats go in `lessons/<slug>/deviations.json` with logged serious attempts; track status (`planned`, `built`, `verified`, `substituted`) in `blueprint.json`; never render final MP4 until every beat is built/verified/substituted.
- **B3.** Blueprint-versus-video verification gate: enforce blueprint presence and git commit order (blueprint commit precedes first scene commit); enforce all beat statuses; coverage check (component/action, camera keyframe, 3D object, SFX cue); beat start/middle/end frame grabs under `reports/<slug>/beats/`; substitution budget (fail if >10% substituted or any `extreme` beat substituted without logged serious attempt); written `reports/<slug>/BLUEPRINT_REPORT.md`; second-look cold comparison against blueprint before final MP4.
- **B4.** Make the docs and the site's generated prompt enforce it: update `docs/START_HERE.md`, `docs/VIDEO_CRAFT_GUIDE.md`, `docs/QUALITY_GATE.md`, `docs/LIBRARY.md`; add `docs/BLUEPRINT_GUIDE.md` (with imagination rule, beat template, fully worked ambitious sample blueprint, and no-excuses rule); add `docs/BLUEPRINT_GUIDE.md` to `STATE.json` `docs_read` hash gate; update `site/template.md` (keep strictly 4-field form); deploy to Cloudflare Pages and verify live prompt; teaser gets its own short blueprint.
- **B5.** Prove it with two lessons on different subjects and levels (e.g., college-level maths + primary-level English), each using the new pipeline end to end: blueprint first & pushed, then build, then gate, then MP4 as GitHub Release asset; fresh visuals; honest `BLUEPRINT_REPORT.md`; fix process/docs weaknesses found after lesson 1 before starting lesson 2.

## OUT OF SCOPE
Uploading, thumbnails and publishing (Zernio); site redesign beyond generated-prompt text; UI refinement pass; changing the two signature voices; changing earlier rounds' rules except where this round says so.
