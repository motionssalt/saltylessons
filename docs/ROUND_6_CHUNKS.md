# Round 6 chunk checkpoint format

After the final script, commit and push `lessons/<slug>/blueprint/CHUNKS.json` (or `blueprint-teaser/CHUNKS.json` for the vertical format). Its `metadata` holds the v2 blueprint header (`version: 2`, `slug`, `format`, `aspect`, `title`, `imaginationRuleAcknowledged: true`, plus the usual optional fields). Its `chunks` array lists `id` (`chunk-01`, etc.), `scriptSpan: {start, end}` (inclusive 1-based lines in the final script), `emotionalArc`, `durationSeconds` (20–60), and `status` (`pending`, `in_progress`, `written` or `reviewed`).

Write one 8–25-beat chunk at a time. Commit and push the matched `chunk-NN.md`, `chunk-NN.json`, and `written` checkpoint together. End Markdown with `### Continuity`; the JSON holds `beats` and `continuity: {visualLanguage, motifs, palette, onScreen, handoff}`. Record the visual state on the final frame and what the next chunk picks up. Review cold against the beat checklist, rewrite the weaker beats, record `reviewFinding` in the manifest and append the change to FINDINGS. Push `reviewed` before introducing another chunk.

To resume, pull the branch and run `node scripts/chunk-blueprint.mjs <slug> long next` (use `teaser` for vertical). A `written` checkpoint needs review, not a rewrite from scratch. Read prior continuity before starting the next pending chunk. When all are reviewed, read the whole lesson for rhythm, callbacks and cross-chunk transitions. Re-run assembly after every source change:

```sh
node scripts/chunk-blueprint.mjs <slug> long assemble
node scripts/blueprint-gate.mjs <slug> long --stage=plan
```

Do not edit assembled outputs. They are byte-checked against canonical assembly and source hashes. Git history confirms separate chunk commits; push each separately as Git alone cannot prove separate pushes.

Build and review chunks in that order. Store stills, the chunk MP4 and a beat-by-beat preview review under `reports/<slug>/chunks/`, with separate teaser paths. Compare each preview against its blueprint, note and fix drift, and push each approval and preview checkpoint before starting the next chunk. Review the complete contact sheet and rhythm before final. Record build-status changes in chunk JSON, then reassemble. Retain the Round 5 approval and substitution rules.

## V2 beat checklist

Retain the legacy beat fields; add `plan.compositionStart` and `plan.compositionEnd` and `plan.elements`. Per element provide `id`, `type`, `position:{x,y}`, `size:{width,height}` in pixels, `layer`, `depth`, named `entrance`, `exit` and `motion`, `exitTiming`, `easing`, `timing`, `secondary`, and `trigger:{word,nth?}`. Use `carry` for persisted entry/exit and `hold` for a deliberately steady element. Every overlapping repeat beyond two uses needs a concrete `plan.motifs` explanation. Consecutive beats may not share an entrance. Use matched transition names across every boundary and give a concrete editorial reason even when a cut or fade is warranted.

Fill `plan.sfx` with `{type,trigger:{word,nth?}|{frame},layer,relativeDb,motionLink}` per cue; otherwise use an empty array and a concrete `plan.silenceReason`. Keep prior mix ceilings. At chunk level add `musicPlan:{swells,ducks,drops,keyChanges}` to `CHUNKS.json`; explain intentional omissions instead of leaving blanks. See `docs/MOTION_LANGUAGE.md` and `docs/TRANSITIONS.md` for the new names and intent.

### Preview evidence and final gate

In **Render lesson → Run workflow**, use the lesson branch, choose one format, `draft`, and `chunk-NN`. The preview is an Actions artifact only. The renderer requires all previous chunk reviews, explicit contiguous scene/beat tags, and narration identical to the chunk's script span. It retains sync, mix, phone-width and image checks; the full-lesson length gate runs on the whole draft/final, not individual clips.

Place evidence under `reports/<slug>/chunks/<format>/chunk-NN/`: `preview.mp4`, `<beat-id>-{start,mid,end}.jpg`, and `REVIEW.json`. The latter records `draftRun`, `sceneSha256` (SHA-256 of `JSON.stringify(selectedScenes)`), `blueprintSha256` (SHA-256 of the serialized chunk beats array with `status` and `deviationRef` omitted), `previewSha256` (file bytes), and per-beat `beats: { B001: {result, notes} }` as `matched`, `fixed`, or a documented `substituted`. Assemble the full-lesson `contact-sheet.png` in that format directory before final. The gate checks evidence, not art direction; the cold comparison remains mandatory.
