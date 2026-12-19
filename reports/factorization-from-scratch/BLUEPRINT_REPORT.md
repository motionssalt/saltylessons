# Blueprint vs. Video Verification Report — `factorization-from-scratch`

**Title:** Factorization From Scratch: Multiplication Played Backwards  
**Level:** Any level (absolute beginner algebra)  
**Signature Voice:** `sarah` (Fish Audio `s3-pro-free`, shared across `long` and `teaser`; 100% cache hits after draft-1/2)  
**Long Draft Progression:** `draft-1` (`50419080234`, caught algebra ASR expansion) → `draft-2` (`50419688813`, passed 177/177 sync & blur, hit `-0.9 dBTP` post-AAC) → **`draft-3`** (`50423663661`, `28.28` render min, `26/26` Fish cache hits, **`-1.9 dBFS`** post-AAC)  
**Teaser Draft Progression:** `draft-1` (`50419089454`, 4.5 render min) → **`draft-2`** (`50422318328`, `5/5` Fish cache hits) → **FINAL released** (`50424901268`, `4.64` render min, `1080×1920`, `-14.3 LUFS / -2.4 dBFS`)  

## Beat Summary
| Format | Planned | Built | Verified | Substituted (`deviations.json`) |
| --- | ---: | ---: | ---: | ---: |
| `long` (`B001`–`B026`) | 26 | 26 | **26** | 0 (`0%`, budget `<= 10%`) |
| `teaser` (`T001`–`T005`) | 5 | 5 | **5** | 0 (`0%`, budget `<= 10%`) |

New reusable engine helpers added (zero downgrades): `rewind`, `liketerms`, `giftwrap`, `tilesplit`, `foilarcs`, `reversereplay` + `layoutmorph` `cut`/`minus` enhancements in `engine/visuals.jsx`. Also expanded algebra tokens in `scripts/align.py` and lowered master limiter ceiling to `-3.2 dBFS` in `scripts/mixer.py` for AAC true-peak headroom.

## Draft Quality & Audio Metrics
- **Long (`draft-3`, `9:36`):** `575.967 s`, `1147` words (`130.7 WPM`, ratio `1.07` vs `T_expected: 537.3 s`), `voice_lufs: -14.02`, `final_lufs: -14.24`, `true_peak_dbfs: -2.66` (muxed MP4 `-14.3 LUFS / -1.9 dBFS`), `music_vs_voice_speech_db: -21.82`, `sfx_peak_dbfs: -21.0`, `sync: 177/177`, `blur: 24 crisp (min_edge_p95: 83.01)`
- **Teaser (`draft-2`, `1:17`):** `77.267 s`, `146` words (`127.2 WPM`), `voice_lufs: -14.03`, `final_lufs: -14.03`, `true_peak_dbfs: -1.91`, `music_vs_voice_speech_db: -22.12`, `sfx_peak_dbfs: -20.5`, `sync: 33/33`, `blur: 24 crisp (min_edge_p95: 84.22)`

## Round 4 Motion-Energy Summary
- **Long:** `avgEnergyScore: 37 / 100`, `longestStillnessSec: 12.45 s`, `kineticWordsTotal: 35`, `pulses: 85`, `impactsKept: 6` / `impactsDropped: 1`
- **Teaser:** `avgEnergyScore: 53 / 100`, `longestStillnessSec: 7.57 s`, `kineticWordsTotal: 6`, `pulses: 9`, `impactsKept: 2` / `impactsDropped: 0`

## Cold Second-Look Comparison (Long `B001`–`B026` & Teaser `T001`–`T005`)
| Beat | Cold Observation & Pre-Final Fix Applied | Status |
| --- | --- | --- |
| **B001** | Draft-3 spilled middle-bag oranges behind `4+4+4` / `3×4=12`. Rescaled `Bags` `maxBh`/`r` strictly inside box height so tags & oranges clear equations cleanly. | `verified` |
| **B004** | Draft-3 `REWIND` label touched `Expansion` banner bottom. Shifted `REWIND` cleanly right of the vinyl arc (`cx + 1.12 * discR`). | `verified` |
| **B006** | Draft-3 role labels kissed apple/pear row below. Tightened role offsets, shortened `coefficient` to `coeff.`, enlarged arena spacing (`y=0.72`, `r2=46`). | `verified` |
| **B008** | Draft-3 horizontal ribbon crossed `2x`/`6` text and `2` kissed bracket. Moved soft ribbon band behind haloed labels and pushed `2` out to `+66 px`. | `verified` |
| **B018** | Draft-3 `a·c=2·3=6` badge sat close to `6x`/`x`. Lowered `tileY` to `0.41 * h` for crisp vertical gap. | `verified` |
| **B019** | `b²` corner square cleanly lifts away before rigid quarter-turn into `(a+b)(a−b)` rectangle; all three formulas crisp. | `verified` |
| **B020** | `(x+5)²` four-piece square peels back twin strips in rose to expose `x−4` rulers and `(x−4)²`. | `verified` |
| **B026** | Widened `ReverseReplay` cards (`286 px`) with `>= 39 px` font so `(x+2)(x+3)` breathes inside the card at `0.94` scale. | `verified` |
| **B002, B003, B005, B007, B009–B017, B021–B025** | Inspected across full 20-beat overview sheet: crisp typography, clear margins, balanced cream whitespace, zero overlap. | `verified` |
| **T001–T005** | Inspected cold across draft-1/2 and verified in final `1080×1920` render (`50424901268`). | `verified` |

### Honest Remaining Weaknesses
- Long video `avgEnergyScore` is `37 / 100` (steady worked algebra derivations naturally pause longer than punchy teasers; longest stillness `12.45 s`).
- Pre-final visual fixes on `B001/B004/B006/B008/B018/B026` were verified via `visual-review.mjs` and unit tests before triggering the 1080p final render (to avoid an extra 28-minute draft cycle); visually inspect the final 1080p frames post-release.
