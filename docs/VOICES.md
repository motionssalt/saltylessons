# Voice catalogue

Pick the voice that fits the lesson (subject, level, mood). Do not pin one voice; avoid repeating the previous lesson's voice unless it is clearly the best fit. Record `voice` and `voice_choice_reason` in lesson.json. A lesson and its teaser always share the voice. Source of truth: `voices/CATALOG.json`.

Measured on CI by `scripts/voice-audition.py` (same 20 s maths passage, 3 tag styles, speech-recognition read-back, pitch and pause stats). Release: `fish-voice-audition-v2-50379980014`.

## adrian (male)
- Tone: warm, deep, steady. Pace: measured (~130 wpm). Energy: low-medium. Accent: neutral English.
- Best for: algebra, calculus, proofs, physics derivations (senior secondary, college).
- Avoid for: primary-age fun content; high-energy hooks.
- Emotion tags: Tags change energy little; [confident] adds a slightly longer pause before the answer. Best default for serious derivations.
- Measured: 130 wpm, median pitch 114 Hz, range 82-206 Hz, longest pause 0.98 s. Speed setting 0.9.
- reference_id: `bf322df2096a46f18c579d0baa36f41d`

## sarah (female)
- Tone: warm, engaged, sincere. Pace: moderate (~134 wpm). Energy: medium. Accent: neutral English.
- Best for: any subject, explanations with worked examples, English and grammar (junior secondary to college).
- Avoid for: none known.
- Emotion tags: [curious] and [confident] lift pitch about 15 Hz and add a little speed; reliable, no tag artefacts.
- Measured: 133 wpm, median pitch 196 Hz, range 150-329 Hz, longest pause 0.92 s. Speed setting 0.86.
- reference_id: `933563129e564b19a115bedd57b7406a`

## ethan (male)
- Tone: curious, clear, slightly brisk. Pace: brisk (~141 wpm). Energy: medium. Accent: neutral English.
- Best for: quick concept explainers, geometry, statistics, science (junior secondary, senior secondary).
- Avoid for: long dense derivations (reduce speed to 0.82).
- Emotion tags: Emotion tags barely change pace; pitch widens under [curious].
- Measured: 141 wpm, median pitch 103 Hz, range 82-247 Hz, longest pause 0.79 s. Speed setting 0.86.
- reference_id: `536d3a5e000945adb7038665781a4aca`

## hannah (female)
- Tone: confident classroom delivery. Pace: brisk (~145 wpm). Energy: medium-high. Accent: neutral English.
- Best for: exam technique, step-by-step methods, English grammar drills (junior and senior secondary).
- Avoid for: very slow reflective content.
- Emotion tags: Tags are subtle; delivery stays level and clear. Shortest pauses, so add explicit [break] before key reveals.
- Measured: 145 wpm, median pitch 225 Hz, range 180-350 Hz, longest pause 0.7 s. Speed setting 0.86.
- reference_id: `9a9cf47702da476aa4629e2506d4a857`

## laura (female)
- Tone: warm educational narrator. Pace: moderate-brisk (~141 wpm). Energy: medium. Accent: neutral English.
- Best for: storytelling lessons, English, vocabulary, history of maths (primary to senior secondary).
- Avoid for: dense symbolic algebra.
- Emotion tags: [confident] speeds it up (+8 wpm) and [curious] widens pitch the most (123-364 Hz); pauses are short, so add [break].
- Measured: 142 wpm, median pitch 175 Hz, range 123-364 Hz, longest pause 0.68 s. Speed setting 0.86.
- reference_id: `e3cd384158934cc9a01029cd7d278634`

## jordan (male)
- Tone: measured, authoritative. Pace: moderate (~139 wpm). Energy: medium. Accent: neutral English.
- Best for: definitions, formal results, physics, economics, college material (senior secondary, college).
- Avoid for: primary level; playful content.
- Emotion tags: Widest pitch range of the set; tags give a clear change in emphasis. Pauses of about 0.9 s read as authoritative.
- Measured: 139 wpm, median pitch 139 Hz, range 81-397 Hz, longest pause 0.92 s. Speed setting 0.88.
- reference_id: `79d0bd3e4e5444b18f7b6d89b5927bf1`

## selene (female)
- Tone: calm, gentle, unhurried. Pace: slow (~123 wpm). Energy: low. Accent: neutral English.
- Best for: primary level, anxious learners, first introductions, revision recaps, mindfulness-style pacing (primary, junior secondary).
- Avoid for: fast-moving exam drills; hype.
- Emotion tags: Tags barely alter delivery; stable and clean. The slowest voice, long pauses up to 1.3 s on [confident].
- Measured: 124 wpm, median pitch 153 Hz, range 133-216 Hz, longest pause 1.31 s. Speed setting 0.9.
- reference_id: `b347db033a6549378b48d00acb0d06cd`

## slax-narrator (male)
- Tone: older, rich narrator. Pace: slow (~120 wpm). Energy: low. Accent: neutral English.
- Best for: history of maths, big-picture stories, science narratives (junior secondary to college).
- Avoid for: fast exam drills.
- Emotion tags: Handles tags cleanly; [confident] gives the most pitch variation. Slowest male voice.
- Measured: 121 wpm, median pitch 141 Hz, range 81-327 Hz, longest pause 0.65 s. Speed setting 0.88.
- reference_id: `9032b5f2e2554b5a957ad655c052af16`

## slax-teacher (male)
- Tone: older, educational, gentle. Pace: slow (~115 wpm). Energy: low. Accent: neutral English.
- Best for: patient step-by-step explanations, primary and junior level (primary, junior secondary).
- Avoid for: energetic hooks.
- Emotion tags: Clean on all three tags; very short pauses, so add [break] for the pause-and-think moment.
- Measured: 115 wpm, median pitch 126 Hz, range 78-327 Hz, longest pause 0.49 s. Speed setting 0.88.
- reference_id: `9585d19da6cd4c089cb80d376b631a49`

## baldi (male)
- Tone: older, educational, expressive. Pace: slow (~114 wpm). Energy: medium. Accent: neutral English, slight character colour.
- Best for: engaging stories and analogies, junior level (primary, junior secondary).
- Avoid for: [calm] tag (mis-pronounced numbers in the audition); serious college proofs.
- Emotion tags: Use [curious] or [confident] only; [calm] produced recognition errors.
- Measured: 114 wpm, median pitch 161 Hz, range 99-282 Hz, longest pause 0.6 s. Speed setting 0.88.
- reference_id: `7a5fad9a7eb3442ca187d6a469912921`

## polo-teacher (female)
- Tone: young, bright, educational. Pace: moderate-slow (~126 wpm). Energy: medium-high. Accent: neutral English.
- Best for: primary and junior secondary explainers, vocabulary, motivation (primary, junior secondary).
- Avoid for: college proofs; long dense derivations.
- Emotion tags: [curious] and [confident] raise pitch and speed (+5 wpm); clean and stable.
- Measured: 126 wpm, median pitch 240 Hz, range 175-369 Hz, longest pause 0.8 s. Speed setting 0.88.
- reference_id: `ea320beb19854fe2932bfd597d376751`

## Rejected
- `7d8934...` (female, entertainment): garbled numbers under [curious].
