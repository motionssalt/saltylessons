# Quality audit (F2), code-derived. Status: PARTIAL

Evidence so far comes from reading `engine/board.jsx`, `engine/strokes.mjs`, `scripts/voice.py`, `scripts/render.mjs`.
Frame-level timestamps are still to be added: release assets are private and the authoring sandbox cannot reach the asset download host, so a workflow must extract contact sheets and commit them to `audit/frames/` (next step).

| # | Fault | Root cause (file) | Fix item |
|---|---|---|---|
| 1 | Voice sounds robotic | `voice.py` uses Edge `en-US-AriaNeural` at rate -5%, no delivery direction; on any error it silently switches to eSpeak NG for all remaining beats (`use_edge=False`), and the renderer only logs providers | F3 |
| 2 | Visuals drift from speech | `voice.py` sets each action start to `t + j/n * length`, i.e. evenly spread across a beat, not tied to words | F3 (measured per-line timings, word anchors) |
| 3 | Feels rushed | scene length = audio + 0.24s default pause + 0.35s; each action defaults to 1.6s max; no holds, no pause before reveals | F4/F6 |
| 4 | No expressiveness | The only entrance is a 20px slide plus fade (`y+(1-b)*20`); scene entrance is a linear opacity .35 to 1 over 9 frames; no spring presets, anticipation, overshoot or squash | F4 |
| 5 | Layout is a static stack | `slot = contentH / actions.length` stacks every action in a fixed vertical slot; the viewport never moves, no camera push, pan or pull back | F4 |
| 6 | Attention not directed | No dimming, scale or colour focus; completed items stay at full brightness | F4 |
| 7 | Writing looks mechanical | Hershey `futural` single-line glyphs, constant speed per stroke, no pen tip, no speed variation | F4 |
| 8 | Story scenes are thin | `Story`/`StoryProp` are a single object moving linearly along a line, no secondary motion, no reactions | F5 |
| 9 | Identical chrome on every scene | Brand text, heading, progress bar repeated; no transitions that carry an object between scenes | F4/F6 |
| 10 | Sound design is generic | Looped `write.wav` under strokes, one SFX per action kind; no impact or hit sounds matched to reveals | F4 |
| 11 | Passcode was builder-chosen | placeholder secret; fixed in F1 | F1 done |

## Next exact step
Add workflow `audit-frames.yml`: download the latest release assets with `gh`, run ffmpeg to extract one frame per 2s plus 1s sequences at key actions, commit contact sheets to `audit/frames/`, then view them via raw URLs and add timestamps to this table.
