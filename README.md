# SaltyLessons

**SaltyLessons** (brand **MOTIONSALT**) makes professional animated tutorial videos for maths, English or any subject: strokes drawn live, narration in two signature voices, diagrams, 3D where it helps, sound effects and quiet ambient music.

A passcode-protected site generates a self-contained prompt. An AI agent writes the lesson into this repository, and GitHub Actions renders it to an MP4 (1920x1080, always) published as a GitHub Release, with an optional 60 to 120 s vertical 1080x1920 teaser.

## How a lesson is made

1. Read `docs/START_HERE.md` and every document it lists.
2. Plan the lesson in chunks (`lessons/<slug>/blueprint/CHUNKS.json`).
3. Write the expressive blueprint one chunk at a time, reviewing and pushing after each chunk.
4. Assemble `BLUEPRINT.md` and `blueprint.json` from the chunks.
5. Build chunk by chunk, with a preview and a cold review for each chunk.
6. Pass the quality gates, then render the final MP4 on GitHub Actions.

Transitions mark real scene changes only. Every beat boundary is either a `continuation` (same elements stay, no transition) or a `scene_change` (a named transition with a written reason). See `docs/TRANSITIONS.md`.

## Repository layout

| Path | What it holds |
| --- | --- |
| `docs/` | Process and craft guides: `START_HERE.md`, `BLUEPRINT_GUIDE.md`, `MOTION_LANGUAGE.md`, `TRANSITIONS.md`, `VIDEO_CRAFT_GUIDE.md`, `LIBRARY.md`, `QUALITY_GATE.md`, plus the append-only `FINDINGS.md` log |
| `engine/` | The [Remotion](https://www.remotion.dev/) rendering engine: board, motion and camera library, kinetic typography, 3D scenes, transitions |
| `lessons/` | One folder per lesson (`lesson.json`, scripts, blueprint chunks, `STATE.json`) and the JSON schemas |
| `scripts/` | Voice, alignment, mixing, sync checks and the gates (script, blueprint, docs, final) |
| `tests/` | Unit tests for the engine and gates |
| `reports/` | Per-lesson evidence: chunk previews, contact sheets, reviews |
| `site/` | The Cloudflare Pages site and the generated-prompt template |
| `voices/` | Voice configuration |
| `reference/`, `research/` | Reference material on motion design and animation |
| `.github/workflows/` | Render, site deploy, validation and showcase workflows |
| `BUILD_STATE.json` | Machine-readable build state and queue, used to resume work |

## Motion library

The camera language (static, followActive, pushIn, pullBack, pan, zoomFocus, whipPan, dollyZoom, rackFocus, handheld, punchIn), the named entrance, exit and accent moves, and the 27 named transitions are documented in `docs/MOTION_LANGUAGE.md` and `docs/TRANSITIONS.md`. Demo reels are attached to the repository's Releases.

## Development

Requires Node 22 and Python 3.

```bash
npm ci
npm test
node scripts/validate.mjs
python3 tests/validate_research.py
python3 -m unittest discover -s tests -p "test_*.py"
```

Renders run on GitHub Actions (`.github/workflows/render.yml`). Chromium, ffmpeg and the voice and audio services are provided there.

## Secrets

This repository is public. API keys (voice, audio, model) and the site passcode are stored only as GitHub Actions secrets and are used by name. They must never be written into files, logs, commits or client code. If you find a credential in this repository, treat it as compromised, rotate it and open an issue without pasting it.

## Status and releases

Finished videos and demo reels are published as GitHub Releases. Build progress and open items are in `BUILD_STATE.json` and `docs/FINDINGS.md`.

## License

No license has been chosen yet. Until one is added, all rights are reserved by the owner (MOTIONSALT).
