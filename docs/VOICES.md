# Signature Voices (Fish Audio `s3-pro-free`)

For consistency and instant brand recognition, **SaltyLessons uses exactly two signature voices — one male and one female — nothing else.**

- Source of truth: `voices/VOICES.json`
- Audition samples (11 voices tested on the same 20 s maths passage across 3 emotion tag styles + Whisper read-back): pre-release `fish-voice-audition-v2-50379980014` (and original Round 3 audition `fish-voice-audition-v1`).
- Changing either signature voice requires explicit owner request.

## Matched Pair: `adrian` & `sarah`

| Metric | `adrian` (male) | `sarah` (female) | Pair fit |
| --- | --- | --- | --- |
| `reference_id` | `bf322df2096a46f18c579d0baa36f41d` | `933563129e564b19a115bedd57b7406a` | Proven across Round 3 finals |
| Tone | Warm, deep, steady | Warm, engaged, sincere | Complementary warmth, zero call-centre feel |
| Measured pace | **130 WPM** (`speed: 0.90`) | **133 WPM** (`speed: 0.86`) | Only **3 WPM apart** |
| Median pitch (range) | 114 Hz (82–206 Hz) | 196 Hz (150–329 Hz) | Distinct registers, natural range |
| Longest pause | **0.98 s** | **0.92 s** | Identical breathing rhythm (0.06 s delta) |
| Tag artefacts | None | None | Reliable across all tested tags |

### `adrian` (male)
- **Best for:** Algebra, calculus, formal proofs, physics derivations, senior secondary and college topics, serious analytical breakdowns.
- **Avoid for:** Playful primary-age hooks (use `sarah` when you want brighter warmth).
- **Emotion tags that work well:** `[calm]` (hard steps, story), `[confident]` (adds a natural breath before reveals/answers), `[curious]` (opening questions), `[satisfied]` (takeaways).

### `sarah` (female)
- **Best for:** Any subject needing warmth and approachable energy — English, grammar, storytelling, intuition-first maths, worked examples, primary through college.
- **Avoid for:** None known.
- **Emotion tags that work well:** `[curious]` and `[confident]` (lift pitch ~15 Hz naturally without rushing), `[calm]` (steady step-by-step), `[satisfied]` (resolution).

## How to Choose Per Lesson

1. Read this doc and pick **either `adrian` or `sarah`** based on subject, level, and mood.
2. Record `voice` (`"adrian"` or `"sarah"`) and `voice_choice_reason` (at least 20 characters explaining subject, level, and mood) in `lessons/<slug>/lesson.json`.
3. A lesson and its teaser **always** share the same voice. Never add other voices or pick randomly.
4. Both voices are strictly enforced by `lessons/lesson.schema.json`, `scripts/voice-gate.mjs`, and `scripts/voice.py`.

## Why Other Auditioned Voices Were Not Chosen

All 11 candidates tested on CI in `fish-voice-audition-v2-50379980014` (`voices/CATALOG.json` kept as historical record only):

| Candidate | Gender | WPM | Max pause | Why not selected |
| --- | --- | ---: | ---: | --- |
| `ethan` | male | 141 | 0.79 s | Faster than `sarah`, shorter pauses; tags barely affect delivery |
| `jordan` | male | 139 | 0.92 s | Very wide pitch swing (81–397 Hz) and formal tone; less warm for younger learners |
| `slax-narrator` | male | 121 | 0.65 s | Too slow/old-style narrator; short pauses |
| `slax-teacher` | male | 115 | 0.49 s | Too slow; very short pauses |
| `baldi` | male | 114 | 0.60 s | **Rejected:** `[calm]` caused speech-recognition number errors |
| `hannah` | female | 145 | 0.70 s | Brisk classroom drill feel; shortest pauses (12 WPM faster than `adrian`) |
| `laura` | female | 142 | 0.68 s | `[confident]` speeds up +8 WPM; short pauses |
| `selene` | female | 124 | 1.31 s | Too low-energy and slow for kinetic hooks |
| `polo-teacher` | female | 126 | 0.80 s | Young/bright; narrower fit (not ideal for college proofs) |
| `7d8934...` | female | — | — | **Rejected:** `[curious]` garbled numbers (WER 0.68) |
