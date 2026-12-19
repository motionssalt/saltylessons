# Blueprint Report — rule-of-thirds-tension (long)

## Counts
- Planned beats: 26 (across 3 chunks, 13 scenes, 12 scene changes)
- Built beats: 26
- Verified beats: 26
- Substituted beats: 0

## Audio Continuity (Round 7 D1 Proof)
- Music architecture: `continuous-single-bed` (`['calm-1']`)
- Music gain range: min `-3.0 dB`, max `3.0 dB`
- Dropouts (music stem): `0`
- Dropouts (final MP4): `0`
- Max sample jump: `0.0107 FS`
- Restart check flagged: `False`
- Loudness: `-14.24 LUFS`, true peak `-2.59 dBFS`

## Motion Energy Summary
- Average energy score: `25/100`
- Longest stillness: `10.83 s`
- Kinetic words total: `0`
- Impacts kept: `3`
- Ambient pulses: `30`

## Second-Look Cold Comparison (Draft Run 50490175936)
- Checked full contact sheet (`reports/rule-of-thirds-tension/chunks/long/contact-sheet.png`, blur check `contrast=249.0`, `edge_p95=109.0`, crisp), all 3 chunk previews (`50486520447`, `50487206628`, `50487863515`), and full draft (`50490175936`).
- All 13 scenes passed 400px phone blur check after switching Scene 13 background from `colorFlood` to `paleDrift` (which previously caused 1 washed-out closing frame on run `50488455324`), forced-alignment sync, 26 caption cues, loudness, and continuous-bed audio check with 0 dropouts.
- Honest weak spots: `kineticWordsTotal` is 0 because emphasis uses `write` headings and DNYX recipes instead of `kind: "kinetic"` words; longest stillness between discrete key events is `10.83 s` (softened visually by continuous dynamic backgrounds and `30` ambient pulses).
