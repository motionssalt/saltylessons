# Blueprint vs. Video Verification Report — `factorization-from-scratch`

**Title:** Factorization From Scratch: Multiplication Played Backwards  
**Level:** Any level (absolute beginner algebra)  
**Signature Voice:** `sarah` (Fish Audio `s3-pro-free`, shared across `long` and `teaser`)  
**Teaser Draft Progression:** `draft-1` (`50419089454`, 4.5 render min) → **`draft-2`** (`50422318328`, 5/5 TTS cache hits)  
**Long Draft Status:** `draft-3` (`50423663661`, `mixer.py` ceiling lowered to `-3.2 dBFS` after `draft-2` passed sync/blur/captions and hit `-0.9 dBTP` post-AAC)  

## Beat Summary
| Format | Planned | Built | Verified | Substituted (`deviations.json`) |
| --- | ---: | ---: | ---: | ---: |
| `long` (`B001`–`B026`) | 26 | 26 | 0 *(pending draft-3 cold review)* | 0 (`0%`) |
| `teaser` (`T001`–`T005`) | 5 | 5 | **5** | 0 (`0%`) |

New reusable engine helpers built instead of downgrading: `rewind`, `liketerms`, `giftwrap`, `tilesplit`, `foilarcs`, `reversereplay` + `layoutmorph` `cut`/`minus` enhancements in `engine/visuals.jsx`.

## Teaser Draft-2 Quality & Audio Metrics
- **Duration:** `77.267 s`, `146` words (`127.2 WPM`)
- **Mix:** `voice_lufs: -14.03`, `final_lufs: -14.03`, `true_peak_dbfs: -1.91`, `music_vs_voice_speech_db: -22.12`, `sfx_peak_dbfs: -20.5`, `errors: []`
- **Word-level Sync (`whisper`):** `33/33` cues passed
- **Phone Blur Check:** `24` frames crisp (`min_edge_p95: 84.22`, `failures: []`)

## Round 4 Motion-Energy Summary (Teaser)
- **Average Energy Score:** `53 / 100`
- **Longest Stillness:** `7.57 s`
- **Kinetic Words:** `6` · **Pulses:** `9` · **Impact Shakes:** `2` kept / `0` dropped

## Cold Second-Look Comparison (`BLUEPRINT.teaser.md` vs. Draft-2 Beat Frames)
| Beat | Blueprint Intent | Cold Observation & Fixes (Draft-1 → Draft-2) | Status |
| --- | --- | --- | --- |
| **T001** | Gift box wraps in terracotta ribbon/bow and unwraps terms | Draft-1 lid hid `x²` and `5x`. Fixed z-order and `termLift = 112`; all three cards (`x²`, `5x`, `6`) pop boldly clear above tilted lid. | `verified` |
| **T002** | Four FOIL arcs over `(x+2)(x+3)` + area box + `x²+5x+6` | Draft-1 `5x` kissed `x+2` ruler and small strips lacked labels. Re-spaced `foilarcs` (`h=0.29`), enlarged `area(2)` (`h=0.295`) with compact padding; all four arcs and labels crisp. | `verified` |
| **T003** | Reverse area morph into `2+3=5` and `(x+2)(x+3)` | Draft-1 equations touched. Raised `area(2)` (`y=0.12, h=0.42`) and spaced equations with clean breathing room. | `verified` |
| **T004** | Fitted rectangle reopens to expanded terms + identity | Crisp margins, all four tile labels (`x²`, `2x`, `3x`, `6`) clear, cobalt `x²+5x+6` centered. | `verified` |
| **T005** | Numbered four-method checklist + kinetic CTA | Clear `(1)`–`(4)` rows and `You can factorize` terracotta sweep with full bottom safe zone. | `verified` |
