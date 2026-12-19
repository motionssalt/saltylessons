# Blueprint Report — standing-wave-nodes (long)

## Counts
- Planned beats: 26 (across 3 chunks, 13 scenes, 12 scene changes)
- Built beats: 26
- Verified beats: 26
- Substituted beats: 0

## Audio Continuity (Round 7 D1 Proof)
- Music architecture: `continuous-single-bed` (`['curious-0']`)
- Music gain range: min `-3.0 dB`, max `2.6 dB`
- Dropouts (music stem): `0`
- Dropouts (final MP4): `0`
- Max sample jump: `0.0173 FS`
- Restart check flagged: `False`
- Loudness: `-14.14 LUFS`, true peak `-2.72 dBFS`

## Motion Energy Summary
- Average energy score: `26/100`
- Longest stillness: `8.97 s`
- Kinetic words total: `0`
- Impacts kept: `3`
- Ambient pulses: `25`

## Second-Look Cold Comparison (Draft Run 50488965780)
- Checked full contact sheet (`reports/standing-wave-nodes/chunks/long/contact-sheet.png`, blur check `contrast=249.0`, `edge_p95=108.0`, crisp) and all 3 chunk previews (`50486518747`, `50487204835`, `50487861722`) plus full draft (`50488965780`).
- All 13 scenes passed 400px phone blur check, forced-alignment sync, 26 caption cues, loudness, and continuous-bed audio check with 0 dropouts.
- Honest weak spots: `kineticWordsTotal` is 0 because text emphasis relied on `write` headings and DNYX `luminousTag`/`fragmentTitle` recipes rather than `kind: "kinetic"` words; longest stillness between discrete key events is `8.97 s` (softened visually by continuous dynamic backgrounds and 30 ambient pulses); Fish Audio truncated one take on an earlier draft before the new self-healing retry resolved it cleanly.
