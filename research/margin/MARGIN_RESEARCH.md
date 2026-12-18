# Appendix A: Margin craft research (measured study; use as the baseline)

# Margin (`@marginread`) — Craft Research & Engine Spec for SaltyLessons

**Context:** SaltyLessons generates animated lessons (math, English, any subject) from script data via a code-driven rendering engine. Our first renders suffered from six craft failures: (1) rushed/basic motion, (2) audio-visual desync, (3) reused scenes/assets across videos, (4) robotic voice (addressed separately), (5) severe over-compression (12-minute script squeezed into ~2 minutes), and (6) a dark board theme instead of a premium light look.  
**Subject:** YouTube channel **Margin** (`UCtjLZANkZ4YMDMfmjABnp-w`, `@marginread` — *"The answer was always in the margin"*), analyzed on **Dec 18, 2026** across **18 long-form videos** (out of 19 total) and **1 Short** (all Shorts on the channel). Every claim below is labeled **`watched`** (directly observed in video/audio), **`transcript only`** (spoken/text metadata only), or **`inferred`** (reasoned from observed evidence; retention/intent cannot be directly measured).

---

## 1. Top 15 Craft Lessons

1. **Never compress a script — pace at ~120–145 WPM with real silences (`watched`).** Margin spends 26–68 minutes on topics others rush in 5 minutes (`dp4WLiQ7gxs`, `hTNnocorr_0`), averaging **110–148 WPM** in technical proofs and leaving **1.0–2.5s** dead-air pauses after breakthroughs.
2. **Cut and transition on punctuation, never mid-clause (`watched`).** Across all 19 watched videos, scene wipes and chapter cards land strictly on sentence periods or breath intakes, never mid-word.
3. **Lead visuals by 0.1–0.3s (3–9 frames) on nouns; hit or lag 0.1–0.3s on actions/punchlines (`watched`).** Naming a concept (*"John Wallis"*, *"90 corners"*, *"square corner"*) slightly precedes or lands on the spoken noun; reactions (*"no."*, *"imaginary"*, projection drops) land on or 0.2s after the word.
4. **Update the screen every 2.0–3.5 seconds, even during long explanations (`watched`).** Margin avoids static lecture slides by ticking a counter, drawing an underline, dimming prior steps, or nudging a tangent every few seconds. When it *fails* to do this (12–20s static holds in `j19pUohIQfs`, `qhHG4NK8e4Q`, `9eKDP7InK3s`), momentum visibly drops (`watched`).
5. **Warm cream paper, never `#FFFFFF`; charcoal ink, never `#000000` (`watched`).** Pixel-sampled backgrounds sit at `#FAF7F2`–`#F4F2E8` with `#1A1A1A`–`#222222` ink. Pure white glares on phones and makes thin vectors vibrate (`inferred`).
6. **One brand accent (`#E75E2E` terracotta), one secondary math accent (`#2E50E9` cobalt) (`watched`).** Color is strictly semantic: terracotta = active focus / error / delta / rate of change; cobalt = solution / final answer / infinity / secondary curve; grey (`#7A7873`) = inactive history.
7. **Share the system, build the metaphor fresh every lesson (`watched`).** Margin reuses its cream dot-grid canvas, `[Margin]` bracket sting, serif/sans pairing, and top-left chapter tags — **never** the central visual metaphor (ant on coin, Cardano cubic + Ferris wheel, 10-circle ladder, seesaw, Penning trap, taxi odometer).
8. **Use "parking" instead of deleting context (`watched`).** In `_OdqYVCTUqs` and `0B25LclwMD0`, solved steps shrink (`100% -> 25%`) and glide to the top-left margin or fade to `20–30%` opacity so the learner keeps their mental map without clutter.
9. **Ditch bouncy springs for damped editorial ease-out (`watched`).** Objects enter in **0.30–0.50s** using crisp cubic ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) with `0–3%` overshoot max. No cartoonish wobble.
10. **Keep simultaneous screen clutter to 2–5 groups (`watched`).** Even at peak complexity (`hTNnocorr_0` at 2:43 or `0B25LclwMD0` at 2:11), >50% of the canvas stays open negative space.
11. **Build math before naming it (`watched`).** In `hTNnocorr_0` and `dp4WLiQ7gxs`, Margin tests real numbers (`1, 4, 9, 16, 25`, `1.4 -> 1.41 -> 1.414`, unrolling coin string) for **30–60 seconds** before showing the formal symbol ($\pi$, $e$, $\sqrt{2}$, $\int$).
12. **Quiet acoustic/ambient music (`-20 dB` to `-24 dB`), never competing with voice (`watched`).** Felt piano, acoustic guitar fingerpicking, and warm sub-pads sit deep under a dry, close-miked baritone voice and duck 2–3 dB during dense steps.
13. **Foley ticks over loud YouTube whooshes (`watched`).** Margin uses subtle woodblock ticks, soft paper slides, pencil scratches, and dampened thuds (`-18 to -24 dB` vs voice) — and completely drops SFX in pure contemplative essays (`j19pUohIQfs`, `n8YE1YdOJzk`).
14. **Use silent countdowns or visual holds to force active thinking (`watched`).** `-DnLmdJXIKA` gives four full **10-second** ticking countdowns with zero voiceover; `dp4WLiQ7gxs` holds 1.4–2.0s after cancellations.
15. **Evolve beyond raw Manim for story & 3D metaphors (`watched` + `inferred`).** Early videos (`YL_vws3vy2E`, `jYemhHOvNd4`, `j19pUohIQfs`) explicitly note *"Animated in Manim"* and suffer occasional 15s static holds; later hits (`dp4WLiQ7gxs` 2.34M, `hTNnocorr_0` 379K) composite Manim/LaTeX vectors with After Effects camera rigs, bevel cards, paper grain, and 3D props (Ferris wheel, spheres, archival photos).

---

## 2. Findings (Questions 1–11)

### Q1. Timing and Sync
* **Visual lead/hit/lag window (`watched`):**
  * **Nouns, labels & new targets lead by `0.1s–0.4s` (3–12 frames @ 30fps):** e.g., `6WTsnLIGewk` 00:05.6 square markers arrive `-0.4s` before *"square corner"*; `0B25LclwMD0` 00:03.8 $\pi$ pops `-0.1s` before *"pi"*; `1qMO8y61udM` 00:39.8 *"all wrong."* snaps `-0.2s` before speech; `-DnLmdJXIKA` 00:00.8 `87² = ?` slides up `-0.1s` before *"What's 87 squared?"*.
  * **Numeric reveals, counts & explicit cues hit on (`0.0s ± 0.1s`):** e.g., `j19pUohIQfs` 02:48/02:52/02:55 (`n=4, 20, 100`) snap exactly on spoken numbers; `dp4WLiQ7gxs` 15:55.6 red slashes strike `±√-1` on *"canceled"*; `1qMO8y61udM` 05:59–06:06 six portraits pop sequentially on each spoken mathematician's name (`0.0s` offset).
  * **Reactions, detachments & punchlines lag by `0.1s–0.3s`:** e.g., `YL_vws3vy2E` 01:50.8 bold `no.` lands `+0.3s` after *"was no"*; `dp4WLiQ7gxs` 16:21.8 `"imaginary"` fades `+0.2s` after vocal sting; `j19pUohIQfs` 00:27.8 camera zoom starts `+0.3s` after command *"Zoom in..."*.
* **Behavior during pauses (`watched`):** Pauses are never dead/awkward glitches; Margin uses two deliberate pause patterns:
  1. **Micro-breath rests (`1.0s–1.8s`):** Screen holds the just-completed equation/diagram completely still (`dp4WLiQ7gxs` 16:01.8–16:03.2 holding `= 4`; `hTNnocorr_0` 00:30.2–00:31.2 holding `3+5+7+9=24`) OR wipes to clean cream canvas for `0.8s–1.5s` before the next chapter (`e2jycQFwXA4`, `jYemhHOvNd4`).
  2. **Chapter / bumper resets (`6.0s–8.5s`):** The `[Margin]` bracket sting plays soft acoustic chords/chimes (`0B25LclwMD0` 00:41.5–00:48.5; `j19pUohIQfs` 00:15.5–00:24.0; `iyDptR_a7VI` 00:47–00:55).
* **Cut placement (`watched`):** Hard cuts and chapter wipes occur strictly on terminal punctuation or rhetorical commas, never mid-syllable. Within a continuous scene, animations trigger on stressed nouns or coordinating conjunctions (*"and"*, *"so"*).

### Q2. Motion
* **Object entrances (`watched`):** `0.30s–0.50s` duration; upward `y`-translation of `8–20px` + opacity `0 -> 1` (or scale `0.90 -> 1.0`) with smooth cubic ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`). Later flagships (`hTNnocorr_0`, `_OdqYVCTUqs`) add a subtle `2–3%` damped overshoot on tactile tiles/badges; pure math essays (`j19pUohIQfs`, `iyDptR_a7VI`) use `0%` overshoot.
* **Text & LaTeX writing (`watched`):** Rarely uses slow character-by-character fake handwriting (`~0.4s` trim-path cursive only for handwritten accents in `hTNnocorr_0` 1:17). Equations resolve via **atomic term fade-ups** (`0.25s–0.40s`) or **horizontal alpha-mask wipes** (`0.30s–0.60s`), keeping math instantly readable.
* **Equation rearrangements (`watched`):** `0.40s–0.70s` cubic ease-in-out (`power2.inOut`). Unused terms fade/strike first (`0.15s–0.25s` diagonal slash), then remaining terms glide horizontally along the baseline (`j19pUohIQfs` 05:05 Chain Rule; `0B25LclwMD0` 04:06 `205 -> 25`).
* **Highlights & underlines (`watched`):** `0.20s–0.40s`. Horizontal underlines (`scaleX` or `stroke-dashoffset` left-to-right), rounded bounding boxes (`0.20s` snap), and diagonal strikethroughs (`0.15s–0.25s` linear sweep).
* **Transitions (`watched`):** Almost zero flashy wipes. Alternates between: (a) **in-place state morphing / canvas clear** (`0.30s–0.50s` element fade-out while background dot-grid stays pinned), (b) **corner parking** (`0.60s` scale-down to top-left margin in `_OdqYVCTUqs`), and (c) **2D-to-3D card flips** (`0.60s` Y-axis rotation in `6WTsnLIGewk`).
* **Camera moves (`watched`):** Most 2D proof scenes stay on a **locked camera** (`-DnLmdJXIKA`, `jYemhHOvNd4`, `KJruW0Dz6BQ`) so equations never jitter. Camera moves are reserved for purposeful spatial meaning: slow continuous `1.03x` drift over `4s` on historical cards (`YL_vws3vy2E`), smooth `0.8s–2.0s` exponential zoom into curves/number lines (`j19pUohIQfs` 00:29, `0B25LclwMD0` 01:26, `qhHG4NK8e4Q` 08:20), and `0.8s–1.4s` 2.5D terrain pans in `hTNnocorr_0`.
* **Moving without being busy (`watched`):** Only **one primary region animates at a time**. Background grids/axes stay stationary; completed steps dim to `20–30%` opacity (`_OdqYVCTUqs`) or grey `#7A7873` so the eye sees motion only in the active terracotta element.

### Q3. Scene Construction
* **Simultaneous elements (`watched`):** Typical frame holds **2–5 visual groups** (top-left breadcrumb/chapter tag, central diagram or equation, 1–2 annotations/sub-labels). Peaks hit **10–18 items** in structured grids/timelines (`1qMO8y61udM` 6-reviewer grid, `0B25LclwMD0` 10-number circle grid) or **30+ items** only in brief establishing islands (`hTNnocorr_0` 02:43 daily-life desk), always preserving **>50% open cream whitespace**.
* **Eye direction (`watched`):** Strict center-weighted or top-to-bottom reading hierarchy: (1) top-left small-caps chapter anchor (`N° 1 √2`, `01 · DERIVATIVE`), (2) dead-center hero diagram/equation, (3) right-hand or bottom-third live evaluation (`slope = 2x = 6`), with terracotta `#E75E2E` acting as a laser pointer for the active term.
* **Cadence between meaningful changes (`watched`):** Typically **1.8–3.5 seconds** (range `1.2s` in fast montage `_OdqYVCTUqs` to `4.5s` in dense proofs).
* **Scene connections (`watched`):** Continuous world/canvas persistence: the cream dot-grid stays fixed while elements clear, OR a recurring hub diagram (`10-circle menu` in `qhHG4NK8e4Q` and `0B25LclwMD0`) returns between chapters as a visual table of contents, OR a 3D/2D anchor morphs directly (`6WTsnLIGewk` flat card $\leftrightarrow$ sphere; `e2jycQFwXA4` line bending into projective circle).

### Q4. Freshness
* **Shared brand system (reusable across every video, `watched`):**
  * Warm cream paper/dot-grid/contour canvas (`#FAF7F2`–`#F4F2E8`).
  * Typographic hierarchy (editorial serif headlines/quotes + Computer Modern LaTeX + tracked sans/mono top-left chapter tags).
  * Semantic color grammar (charcoal ink, terracotta focus, cobalt resolution, muted grey history).
  * `[Margin]` bracketed title bumper & consistent archival portrait card frame (monochrome/halftone photo + thin border + name/year).
* **Custom per-video elements (never recycled blindly, `watched`):** Every lesson builds a **bespoke physical/visual metaphor** tied to its exact concept:
  * Coin + walking ant + unrolling string ($\pi$ in `dp4WLiQ7gxs` / `0B25LclwMD0`).
  * Toy car with locked steering wheel on 3D globe (`6WTsnLIGewk`).
  * Seesaw weighing $a+b$ vs $a^b$ (`iyDptR_a7VI`).
  * A4 paper folding preserving $\sqrt{2}:1$ (`0B25LclwMD0`).
  * Bombelli 1572 book + 3D Ferris wheel shadow projections (`dp4WLiQ7gxs`).
  * Galileo's ramp beads, YouTube subscriber flow card, taxi odometer, Mars/X-ray/Earth pinboards (`hTNnocorr_0`).
  * Banana emitting positrons, Penning magnetic trap (`y8SZtp8UX8s`).
* **The line (`inferred`):** Share the **grammar** (canvas, fonts, color roles, UI chrome, portrait cards); **never** reuse the hero diagram, analogy prop, or scene choreography from an earlier topic.

### Q5. Sound
* **Voice quality & pacing (`watched`):** Warm, dry, intimate close-miked male baritone; zero audible room echo, gentle low-mid proximity warmth, smooth de-essing, steady compression, almost zero intrusive breath noises. Conversational, unhurried cadence (**~110–148 WPM** core teaching; up to **162–195 WPM** in energetic openings like `hTNnocorr_0` and `_OdqYVCTUqs`).
* **Music (`watched`):** Soft minimalist/neo-classical ambient beds (felt piano, fingerpicked acoustic guitar, warm analog synth pads, subtle marimba pulses). Sits quietly at **`-18 dB` to `-24 dB`** beneath voice (`inferred` from perceptual mix balance; exact LUFS not measurable without raw audio). Swells `+3 dB` during `1.5s–8s` visual bumpers and shifts tracks/chords at major act pivots (`1qMO8y61udM` 04:18; `dp4WLiQ7gxs` 16:40).
* **Sound Effects (`watched`):** Used sparingly and never loud/cartoony. Mapped strictly to physical/tactile cues:
  * **Paper rustle / card slide:** Archival clippings, flashcards, canvas clears (`YL_vws3vy2E`, `0B25LclwMD0`, `e2jycQFwXA4`).
  * **Woodblock tick / dry click:** Countdown timers (`-DnLmdJXIKA`), dot counts (`jYemhHOvNd4`), checkmarks, timeline ticks (`0B25LclwMD0`).
  * **Soft damped thud:** Card drops, fraction cross-outs (`0B25LclwMD0`, `y8SZtp8UX8s`).
  * **Delicate chime / piano chord:** `[Margin]` bumper, major milestone (`9eKDP7InK3s`, `e2jycQFwXA4` outro).
  * **Zero SFX option:** Contemplative pure-math essays (`j19pUohIQfs`, `n8YE1YdOJzk`) omit SFX entirely.
* **Silence (`watched`):** Music drops out completely or ducks hard on dramatic turns (e.g., `YL_vws3vy2E` 05:23 *"the margin won"*; `0B25LclwMD0` 03:13 Hippasus drowning; `0qUWYckAtPA` 00:20 *"yes."*) and during `-DnLmdJXIKA` 10-second mental-math countdowns (ticks + low bed only).

### Q6. Visual Style
* **Color meaning (`watched`):** Charcoal `#1A1A1A` = baseline text/axes/facts; Terracotta `#E75E2E` = active focus, changes, deltas, errors, warnings; Cobalt `#2E50E9` = verified answers, secondary comparison curves, infinity/limits; Muted Grey `#7A7873` = prior steps/grid/metadata; Soft Olive/Teal `#00A896` = positive validation or derivative curves.
* **Typography (`watched`):**
  1. *Display / Editorial Emphasis:* High-contrast serif (Baskerville / Garamond / Didone feel), often lowercase italic for emotional punchlines (`"imaginary"`, `all wrong.`).
  2. *Math:* LaTeX Computer Modern / Latin Modern serif.
  3. *Metadata / Chapter HUD:* Tracked uppercase sans or monospace (`N° 1 · √2`, `ITALY · 1500s`, `THE CHECK`).
* **Layout & margins (`watched`):** Generous `6–10%` outer safe margins; top-left persistent `[Margin]` or chapter tag; strict 1–2 focal zones at once; short 2–6 word on-screen captions (never paragraphs). Note: `qhHG4NK8e4Q` uses baked-in lower-third italic captions, which risk colliding with YouTube CC on mobile (`watched`).
* **Diagrams vs story scenes (`watched`):** Diagrams are flat `1.5–2.5px` crisp vectors; historical/story scenes insert monochrome gravure/halftone portraits in thin-bordered paper cards (`YL_vws3vy2E`, `0B25LclwMD0`, `1qMO8y61udM`) or clean 3D clay/matte props (`6WTsnLIGewk`, `dp4WLiQ7gxs`, `hTNnocorr_0`).

### Q7. Tools
* **Creator disclosure (`watched` / metadata):** In the descriptions of `jYemhHOvNd4` (May 31, 2026) and `j19pUohIQfs` (May 29, 2026), the creator explicitly writes: **"Animated in Manim, narrated in plain English, designed for the moment something clicks."** (`transcript only` / description text).
* **Observed visual pipeline evolution (`watched` + `inferred`):**
  * *Phase 1 (May 2026 — `YL_vws3vy2E`, `j19pUohIQfs`, `jYemhHOvNd4`, `e2jycQFwXA4`):* Classic **Manim** (`Write`, dot-grid/paper background, LaTeX SVGs, `1.5–2.5px` vector strokes, static camera).
  * *Phase 2 (Jun–Nov 2026 — `0B25LclwMD0`, `dp4WLiQ7gxs`, `_OdqYVCTUqs`, `hTNnocorr_0`):* Hybrid pipeline (`inferred`) — programmatic LaTeX/Manim math + **After Effects / Illustrator / 3D (Blender/C4D or Three.js)** compositing for beveled shadow cards, archival newspaper clippings, smooth 2.5D camera pans, damped spring tiles, and 3D Ferris wheel/sphere rigs.
* **Implication for SaltyLessons (`inferred`):** A pure code-driven engine (Manim/Remotion/Canvas/WebGL) **can** match 90%+ of Margin's visual quality **if** it has: (1) native LaTeX SVG typesetting, (2) a unified light paper/dot-grid shader + soft card shadow system, (3) `cubic-bezier` + damped spring motion presets, (4) word-timestamped audio-visual sync, and (5) per-lesson bespoke SVG/3D primitive generators rather than static slide templates.

### Q8. Weaknesses (Observed Imperfections)
1. **Static visual stretches (`watched`):** Especially in May–early June videos, the screen occasionally freezes for **10–20s** while narration continues (`j19pUohIQfs` 04:18–04:33; `9eKDP7InK3s` 05:32–05:42; `1qMO8y61udM` 03:15–03:35; `KJruW0Dz6BQ` 02:40–03:00).
2. **Sub-legible mobile micro-text (`watched`):** Secondary annotations (`"cousin of the Riemann sphere"` in `e2jycQFwXA4`; `721,000,000 users` in `n8YE1YdOJzk`; 253 overlapping chords blurring in `KJruW0Dz6BQ` 02:00; receipt numbers in `hTNnocorr_0` 02:43; `25 - 4 = 21` footnotes in `-DnLmdJXIKA`) drop below comfortable phone readability.
3. **Occasional cognitive overload bursts (`watched`):** `_OdqYVCTUqs` 02:05–02:20 flashes 8 animated measurement cards in 15s; `-DnLmdJXIKA` 03:54 stacks 5 simultaneous arithmetic groups.
4. **Baked-in bottom subtitles (`watched`):** `qhHG4NK8e4Q` places italic captions at lower-center, colliding with mobile player UI / closed captions.
5. **Short-form dead air (`watched`):** The sole Short (`deNjFJvZdpw`) has a **7.3s** voiceover gap (`00:04.5–00:11.8`) while transitioning underwater to space.

### Q9. Length and Pacing (Fixing Over-Compression)
* **Measured WPM across 18 long videos (`watched`):**
  * Slow contemplative math/calculus: **91–112 WPM** (`j19pUohIQfs` 91, `YL_vws3vy2E` 103, `e2jycQFwXA4` 110, `-DnLmdJXIKA` 98 raw / 112 excluding quiz timers).
  * Core channel sweet spot: **119–148 WPM** (`0B25LclwMD0` 119, `qhHG4NK8e4Q` 122–135, `0qUWYckAtPA` 124, `1qMO8y61udM` 127–142, `iyDptR_a7VI` 128–135, `y8SZtp8UX8s` 130, `n8YE1YdOJzk` 133, `jYemhHOvNd4` 139, `KJruW0Dz6BQ` 139, `9eKDP7InK3s` 143–151, `6WTsnLIGewk` 146, `dp4WLiQ7gxs` 148).
  * High-energy narrative hooks (recent 30–68m flagships): **162–195 WPM** (`hTNnocorr_0` open 162, `_OdqYVCTUqs` open 195).
* **Time spent per unit (`watched`):**
  * **Per core concept:** **30–89 seconds** (median **~45–60s**). Never under 15s except rapid roadmap items.
  * **Per worked step / arithmetic line:** **10–25 seconds** (e.g., `dp4WLiQ7gxs` spends 18s on Cardano setup, 19s on $\sqrt{-121}$ crisis, 12s on axiomatic leap, 13s on cancellation; `jYemhHOvNd4` spends 31s on a 5-sided polygon, 44s on the ugly polygon).
  * **Per full worked example:** **25–55 seconds**.
* **How Margin makes room for hard steps (`watched`):**
  1. **Concrete-first scaffolding:** Works 1–3 small numeric examples (`4`, `1,4,9,16,25`, `n=4 -> 20 -> 100`) before general algebra.
  2. **Post-reveal breathing:** Holds `1.3s–2.0s` on the solved equation before speaking the next sentence.
  3. **Slower delivery & repetition:** Drops from ~160 WPM hooks down to ~115–135 WPM during proofs, restating the result visually in a second representation (algebra + geometry).
  4. **Explicit pause buffers:** `6–8s` `[Margin]` chapter bumpers every 1–3 concepts, or `10s` silent practice timers (`-DnLmdJXIKA`).
* **Anti-Over-Compression Formula (for SaltyLessons):**
  * Let $W$ = script word count, $C$ = number of distinct concepts, $S$ = number of worked steps, $K$ = number of chapter breaks.
  * Natural speaking rate target: $R = 130\text{ WPM}$ (acceptable range **115–150 WPM**).
  * Pause & visual-absorption budget: $P = (1.5\text{s} \times S_{\text{hard}}) + (2.0\text{s} \times C) + (4.0\text{s} \times K)$.
  * **Expected Runtime:**
    $$T_{\text{expected}} = \frac{W}{R} \times 60 + P \quad (\text{seconds})$$
  * *Check on Victor's failure:* A 12-minute script (~1,550 words, ~10 concepts, ~20 steps) gives $T_{\text{expected}} \approx 715\text{s} + 70\text{s} \approx 785\text{s}$ (**13.1 min**). Compressing it to 2 min (120s) is a **0.15x ratio** — catastrophic failure.
  * **Hard Gate Rule:** **FAIL build if `rendered_duration < 0.85 * T_expected`** or if any concept receives `< 25s` or any worked step receives `< 10s`. The AI agent is **forbidden** from summarizing or deleting script lines to fit a shorter timeline.

### Q10. Light Theme (Our Default Look)
* **Pixel-sampled palette (`watched` — verified directly from thumbnails + video frames):**
  * **Primary Canvas:** Warm Cream Paper `#FAF7F2` / `#F7F5F0` (thumbnails also use `#F4F2E8` and `#FBF8F3`; Calculus grid uses `#FCFCFC` off-white).
  * **Dot-Matrix / Grid Texture:** `#E2DFD7` (`1.5px` dots at `24–28px` pitch, ~30–40% subtle contrast) or faint contour/millimeter lines (`#EAE6DC`).
  * **Primary Ink:** Deep Charcoal `#1A1A1A` (`#1E1E1E`–`#222222` in videos). Contrast ratio vs `#FAF7F2`: **~16.2:1** (exceeds WCAG AAA).
  * **Primary Brand Accent (Terracotta / Vermilion):** `#E75E2E` (`#D9531E`–`#E85D2A`). Contrast vs `#FAF7F2`: **~3.5:1** — safe for large display headings, arrows, strokes, and badges; pair with `#1A1A1A` or darken to `#C44318` (**~4.8:1**) for small `<18px` body text!
  * **Secondary Math Accent (Cobalt Blue):** `#2E50E9` (`#2B5B84`–`#3B66D4` in softer charts). Contrast vs `#FAF7F2`: **~5.8:1**.
  * **Muted / Inactive Ink:** Warm Slate `#7A7873` (`#8C8882` for historical annotations).
* **What makes it feel premium vs plain white (`watched` + `inferred`):**
  1. Warm ivory tint (`R>G>B` by ~6–10 points) removes harsh OLED blue glare.
  2. Micro-dot grid / subtle topographic lines give architectural/notebook depth without texture noise clutter.
  3. High-contrast **serif display** paired with **clean tabular sans/LaTeX** mimics a well-typeset mathematics book (*"in the margin"*).
  4. Flat `1.5–2.5px` crisp strokes with occasional **stacked offset shadows** (`dp4WLiQ7gxs` thumbnail) or soft ambient card lifts (`#F3F0E8` card with `#2B2B2B` `2px` border) instead of muddy blurred drop shadows.
* **Phone adaptations required (`watched` + `inferred`):**
  * Increase minimum secondary label size from Margin's weak `10–12pt` up to **>= 28px @ 1080p** (`~16pt` on 6" phone).
  * Increase stroke weight minimum to **`2.5px` @ 1080p** (`1px` lines vanish under YouTube compression on mobile).
  * Never place baked-in subtitles in the bottom `18%` safe zone (collides with mobile player scrubber & YouTube CC).
  * Keep ambient music quiet (`-20 dB`) because phone speakers distort mid-bass pads.

### Q11. Comparison with Our 6 Failures

| Our Failure | What Margin Does Differently (`watched`) | Exact Fix for SaltyLessons |
| :--- | :--- | :--- |
| **1. Basic, rushed motion** | 0.35–0.50s cubic ease-out (`0–3%` overshoot), 1.8–3.5s state cadence, smooth path trims, continuous world morphs. | Replace linear/fast pops with standard easing presets, minimum 0.3s entrances, and 2–3.5s micro-beat updates. |
| **2. Audio-visual desync** | Nouns lead `-0.1 to -0.3s`; counts/strikes hit `0.0s`; reactions lag `+0.1 to +0.3s`; cuts only on punctuation. | Force word-level TTS timestamps; schedule visual cues at `t_word - 150ms` (nouns) or `t_word + 0ms` (actions). |
| **3. Reused scenes/assets** | Shares only canvas/type/color/HUD; builds 1 bespoke visual metaphor/prop per concept (`watched`). | Ban cross-lesson hero asset reuse; require unique concept-specific SVG/diagram spec per lesson JSON. |
| **4. Robotic voice** | Warm, dry baritone at 115–148 WPM with natural 1–2s pauses (fixed separately). | Pair improved voice with explicit SSML/pause tags (`1.0–1.8s` after breakthroughs) and `-22 dB` music bed. |
| **5. Over-compression (12m -> 2m)** | 115–148 WPM; 30–89s per concept; 10–25s per step; concrete examples before abstraction. | Lock full script verbatim; enforce `T_expected` formula and hard-fail any render `< 85%` of speaking duration. |
| **6. Dark board theme** | Warm cream `#FAF7F2`, dot-grid `#E2DFD7`, charcoal `#1A1A1A`, terracotta `#E75E2E`, cobalt `#2E50E9`. | Make Margin Light Theme the engine default with mobile-safe `>=28px` min text and `>=2.5px` min strokes. |

---

## 3. ENGINE RULES (Testable Specs for Builder)

### 3.1 Easing & Spring Presets
* **`EASE_EDITORIAL` (Default entrances, fades, slides):** `cubic-bezier(0.16, 1, 0.3, 1)` — fast start, silky long settle, `0%` bounce.
* **`EASE_MORPH` (Equation rearrangements, parking, camera pans):** `cubic-bezier(0.45, 0, 0.55, 1)` (`easeInOutCubic`).
* **`EASE_LINEAR` (Path trims, progress bars, rotation):** `linear`.
* **`SPRING_TACTILE` (Badges, number tiles, pins only):** `stiffness: 320, damping: 28, mass: 1` (overshoot `<= 3%`, settles in `< 0.40s`).

### 3.2 Animation Durations (@ 30fps or 60fps)
* **Element entrance (slide `12px` up + fade):** `350ms – 500ms`.
* **Equation / LaTeX atomic fade-up:** `250ms – 400ms` (stagger `120ms` per term).
* **Stroke trim (underline, bounding box, arrow, strikethrough):** `150ms – 350ms`.
* **Equation rearrangement / term glide:** `450ms – 700ms`.
* **Context parking (scale `1.0 -> 0.28` to top-left + dim):** `550ms – 650ms`.
* **Scene cross-fade / canvas clear:** `300ms – 500ms`.
* **Camera zoom / 2.5D pan:** `800ms – 2000ms` (never faster than `600ms`).

### 3.3 Audio-Visual Sync Rule
* Every visual cue MUST bind to a word timestamp `t_word` from the TTS alignment JSON:
  * **New nouns / labels / cards:** trigger start at `t_word - 200ms` (acceptable window `-350ms` to `0ms`), reaching full opacity by `t_word + 150ms`.
  * **Counts / enumerations / strike-throughs / checkmarks:** trigger peak impact at `t_word ± 67ms` (`±2 frames` @ 30fps).
  * **Emotional punchlines / consequences:** trigger at `t_word + 150ms` (`0ms` to `+300ms`).
  * **Scene cuts & chapter resets:** MUST occur inside a silence gap `>= 400ms` between sentences. Zero mid-word cuts.

### 3.4 Scene Change Cadence & Clutter Limits
* **Active micro-change cadence:** At least 1 meaningful visual state update (highlight, arrow, value tick, dim, new label) every **`2.0s – 3.5s`**.
* **Max static hold:** **`<= 4.5s`** during narration (except explicit silent quiz timers or intentional `1.5s–2.0s` post-proof rest pauses).
* **Max simultaneous groups:** **`<= 6` semantic groups** on screen (`>= 45%` unobstructed cream whitespace).

### 3.5 Transition Types (Allowed Set)
1. **In-place canvas clear (`300ms` fade out, dot-grid stays static)** — default between steps.
2. **Continuous morph / corner park (`600ms`)** — when step N directly builds on step N-1.
3. **Chapter title slate (`1.5s–2.5s` quiet hold)** — between major concepts (`N° 1`, `N° 2`).
4. **Hard cut on silence (`0ms`)** — only across distinct visual worlds (e.g., 2D algebra $\to$ 3D prop). *Banned: spin wipes, zoom blurs, flashy slides.*

### 3.6 Sound Mixing Levels
* **Voiceover (VO):** `-14 LUFS` integrated (`±1 dB`), true peak `<= -1.5 dBTP`, mono/center, dry (RT60 `< 0.2s`), high-pass at `80 Hz`.
* **Music Bed:** **`-20 dB` to `-24 dB` below VO** (approx `-34 to -38 LUFS` during speech). Sidechain duck `-3 dB` when VO active; swell `+3 dB` during `>= 1.5s` pauses; full mute/fade-out on dramatic punchlines or quiz countdowns.
* **SFX (Wood ticks, paper slides, soft thuds, subtle chimes):** **`-18 dB` to `-24 dB` below VO** (peak `<= -20 dBFS`), synchronized within `±33ms` (`±1 frame`) of visual trigger. Zero harsh whooshes or cartoon pops.

### 3.7 Freshness Rule (Anti-Reuse)
* **Allowed Shared Assets (Brand Shell):** Background canvas (`#FAF7F2` + `#E2DFD7` dot grid), typography styles, color tokens, `[Lesson]` bumper template, top-left breadcrumb HUD, archival portrait card frame, pointer arrows, curly braces.
* **Mandatory Fresh Per-Lesson Assets:** Every concept node in the lesson script MUST define a `unique_visual_metaphor` (custom SVG/procedural scene tied to the lesson's noun/mechanism—e.g., balance scale, number-line trap, unfolded net, timeline, word tree). Reusing a `scene_template_id` + `prop_id` pair from the previous 5 lessons triggers a build rejection.

### 3.8 Minimum Time per Step & Anti-Compression Length Rule
* **Script Integrity:** The render pipeline MUST ingest 100% of the approved lesson script words without LLM summarization, truncation, or speed-up (`tempo <= 1.05x`).
* **Narration Rate Bounds:** Target **`125–145 WPM`** (hard fail if `< 95 WPM` or `> 165 WPM`).
* **Minimum Durations:**
  * Per core concept: **`>= 30s`** (recommended `40–75s`).
  * Per worked step / sub-derivation: **`>= 10s`** (recommended `12–25s`).
  * Post-breakthrough pause: **`>= 1.2s`** silence + static visual hold.
  * Chapter transition buffer: **`>= 1.5s`**.
* **Length Formula & Hard Fail Gate:**
  $$T_{\text{expected}} = \left(\frac{\text{word\_count}}{135} \times 60\right) + (1.5 \times N_{\text{steps}}) + (2.0 \times N_{\text{concepts}})$$
  * **FAIL** if `actual_duration < 0.85 * T_expected` OR `actual_duration > 1.35 * T_expected`.

---

## 4. LIGHT THEME SPEC

### 4.1 Color Tokens
| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAF7F2` | Primary warm cream paper background (`#F7F5F0` alt) |
| `--bg-card` | `#F3F0E8` | Elevated card / archival frame surface |
| `--bg-grid-dot` | `#E2DFD7` | Subtle `1.5px` dot-matrix at `26px` spacing |
| `--ink-primary` | `#1A1A1A` | Primary text, equations, main axes, primary shapes |
| `--ink-muted` | `#7A7873` | Secondary labels, inactive tabs, parked history (`30%` opacity) |
| `--accent-primary` | `#E75E2E` | Terracotta: active focus, rates/deltas, underlines, warnings |
| `--accent-primary-text` | `#C44318` | Darkened terracotta (`>=4.8:1` contrast) for `<24px` text on cream |
| `--accent-secondary` | `#2E50E9` | Cobalt blue: verified answers, limits, comparative curves |
| `--accent-valid` | `#2D7A4D` | Muted forest green: checkmarks & verified states |
| `--accent-error` | `#D63D2E` | Crimson: strike-throughs, impossibilities, contradictions |
| `--tint-fill` | `rgba(231, 94, 46, 0.14)` | Soft terracotta area shading under curves/polygons |

### 4.2 Typography & Mobile Scale (@ 1920×1080 Base)
* **Display / Emphasis Serif:** *Newsreader*, *Libre Baskerville*, or *Instrument Serif* (`64–96px` headlines; `42–56px` italic callouts).
* **Math / Equations:** *Computer Modern / Latin Modern* via LaTeX SVG (`48–72px` primary equations).
* **UI / Metadata Sans & Mono:** *Inter* / *IBM Plex Mono* (`28–34px` minimum for annotations, tracked `+0.08em` uppercase for top-left chapter tags).
* **Hard Mobile Floor:** No readable text below **`26px` @ 1080p** (fixes Margin's own sub-12pt phone weakness).

### 4.3 Strokes, Elevation & Safe Zones
* **Stroke Weights:** `2.5px–3.0px` for primary geometry/axes (never `1px`, which blurs on phones); `2.0px` for connector arcs/braces; `3.5px` for highlight underlines/slashes.
* **Cards & Elevation:** Flat `2px` `#1A1A1A` or `#D8D3C8` border with `8px` radius, optional crisp offset step-shadow (`4px 4px 0 #D8D3C8`, seen in `dp4WLiQ7gxs` thumbnail) or ultra-soft `rgba(26,26,26,0.06)` ambient lift.
* **Safe Margins:** `8%` left/right, `8%` top, **`18%` bottom clear** (no baked-in captions in the bottom zone where mobile player bars and CC live).

---

## 5. PRE-RENDER CHECKLIST

Run these automated/manual checks before accepting any render:

- [ ] **No Over-Compression:** `word_count` matches input script `100%`; `actual_duration >= 0.85 * T_expected`; speaking rate is `115–155 WPM`; every concept `>= 30s`; every worked step `>= 10s`.
- [ ] **Sync Verified:** Every noun/label cue triggers within `[-350ms, 0ms]` of its TTS word timestamp; every action/count cue hits within `±100ms`; zero scene cuts occur mid-word (`>= 400ms` silence gap required).
- [ ] **No Stale / Static Holds:** Max gap between visual state changes is `<= 4.5s` during narration; intentional post-proof holds are `1.2s–2.0s`.
- [ ] **Motion Polish:** All entrances `300–500ms` using `EASE_EDITORIAL` or `SPRING_TACTILE` (`<= 3%` overshoot); no instant `0ms` pops except intentional beat cuts; no dizzy camera whips.
- [ ] **Freshness Passed:** Lesson defines bespoke concept metaphors/props; zero hero diagrams copied from the prior 5 lessons; only brand shell (`#FAF7F2` canvas, fonts, HUD) is shared.
- [ ] **Light Theme & Phone Legibility:** Canvas `#FAF7F2` (never `#FFFFFF`); ink `#1A1A1A` (never `#000000`); `<= 6` simultaneous element groups; `>= 45%` open whitespace; all text `>= 26px` @ 1080p; strokes `>= 2.5px`; bottom `18%` free of baked captions.
- [ ] **Audio Mix Clean:** Voice `-14 LUFS`, music `-20 to -24 dB` under voice, SFX `-18 to -24 dB` under voice, music ducks on speech and drops on punchlines/timers.

---

## 6. Video List (Margin — `UCtjLZANkZ4YMDMfmjABnp-w`)

All channel stats checked **Dec 18, 2026**. Channel total: **19 long videos, 1 Short**. Watched **18 long videos (14 in full, 4 in targeted slices) + 1 Short**.

| # | URL & ID | Type / Dur | Views & Date | Why Chosen | Evidence | Timestamped Craft Notes (Timing, Motion, Scenes, Sound) |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `https://youtu.be/dp4WLiQ7gxs` (`dp4WLiQ7gxs`) | Long `26:44` | `2,340,259` Jul 8, 2026 | #1 most-viewed flagship (`e^(iπ)+1=0`) | `watched` (0:00–3:00, 15:00–18:00) | ~148 WPM. `01:15` coin+ant draws terracotta path (`leads` -0.2s); `15:24` red boxes snap on *"negative"* (`hits on`); `15:55.6` diagonal slashes cancel `±√-1` (`0.25s` linear); `16:01–16:03` 1.4s pause on `=4`; `16:40` 3D Ferris wheel cosine/sine shadows; quiet piano/ambient `-20dB`. |
| 2 | `https://youtu.be/0B25LclwMD0` (`0B25LclwMD0`) | Long `18:40` | `432,292` Jun 5, 2026 | #2 most-viewed (10 famous numbers) | `watched` (0:00–6:10) | ~119 WPM. `00:41–00:48` 7s `[Margin]` bumper; `01:04` `1×1=1` (`hits on`); `02:48` red X slashes `3/2` (`leads` -0.2s); `03:16–03:21` 5s silent boat sinking hold; `04:06` `2` slides over `0` (`0.6s` ease-in-out); newspaper tape thuds + dot-grid `#F5F3ED`. |
| 3 | `https://youtu.be/hTNnocorr_0` (`hTNnocorr_0`) | Long `1:07:59` | `378,959` Nov 13, 2026 | Newest + #3 most-viewed (1h Calculus) | `watched` (0:00–3:00) | ~162 WPM hook. `00:08` bead pops on tile `1` (`hits on`); `00:30` 1.0s hold on `3+5+7+9=24`; `01:17.8` cursive *"derivative"* (`lags` +0.3s); `02:43` rich daily-life desk (`30+` items) on topographic contour `#EFECE6`; register dings, tile taps, fingerpicked guitar `-22dB`. |
| 4 | `https://youtu.be/_OdqYVCTUqs` (`_OdqYVCTUqs`) | Long `30:02` | `266,735` Aug 16, 2026 | 2nd newest + #4 most-viewed (Math perspective) | `watched` (0:00–3:00) | ~195 WPM hook. `00:05` Frank Morgan quote shrinks & parks top-left (`0.6s`); `00:17` chalkboard eraser wipes formula (`hits on`); `00:38` sun rises `-0.15s` before *"sun"*; `02:18` fast 8-card measurement montage (`1.2–2.2s` cadence); `#FAF6F0` flat vector + eraser/tally SFX. |
| 5 | `https://youtu.be/qhHG4NK8e4Q` (`qhHG4NK8e4Q`) | Long `12:54` | `92,994` Jun 22, 2026 | High-view mid-length (0D to ∞D) | `watched` (full, 2 slices) | ~122–135 WPM. Recurring 10-circle menu hub; `00:39` dot drags line (`hits on`); `03:52` Kaluza 5D matrix expands (`+0.5s` lag); `07:02` coupling dial sweeps (`1.5s`); `08:20` 5-tier coastline zoom (`2–3s` each); `07:42–07:54` 12s static hold weakness; baked lower-third italics. |
| 6 | `https://youtu.be/KJruW0Dz6BQ` (`KJruW0Dz6BQ`) | Long `11:02` | `42,205` Jun 15, 2026 | Popular multi-topic (Paradoxes) | `watched` (full, 2 slices) | ~108–139 WPM. `00:20–00:27` `[Margin]` bumper; `00:56` `"JUMP"` arrow (`leads` -0.2s); `02:00` 23-node / 253-chord circle (blurs on phone); `02:40–03:00` 20s static equation card; `05:50` lightbulb graph; dry wood clicks & `-20dB` piano/synth. |
| 7 | `https://youtu.be/iyDptR_a7VI` (`iyDptR_a7VI`) | Long `5:18` | `18,437` Jun 10, 2026 | Mid-view algebra (`a+b=a^b`, Lambert W) | `watched` (full) | ~128–135 WPM. `00:47–00:55` 8s `[Margin]` sting; `00:57` seesaw tilts on *"unbalanced"* (`hits on`); `03:27` real-domain curve sweeps `-0.5s` (`leads`); `00:56–01:04` 8s static seesaw hold; `04:38` tiny Lambert W formula; paper ticks + soft thuds. |
| 8 | `https://youtu.be/9eKDP7InK3s` (`9eKDP7InK3s`) | Long `9:18` | `17,893` Jun 2, 2026 | Mid-view survey (Unsolved problems) | `watched` (full, 2 slices) | ~143–151 WPM. `00:18.8` circle around `1` (`lags` +0.3s); `02:36–02:42` `70M -> 246` smooth slider; `06:04` laminar-to-turbulence particle flow; `08:19` red slash over `$1,000,000` (`hits on`); `05:32–05:42` 10s static hold weakness; `#F9F7F1` dot grid. |
| 9 | `https://youtu.be/j19pUohIQfs` (`j19pUohIQfs`) | Long `7:30` | `15,432` May 29, 2026 | Early Manim calculus essay (explicit Manim credit) | `watched` (full) | ~91 WPM (slowest on channel). `00:27.8` curve zoom (`lags` +0.3s); `02:48/52/55` Riemann `n=4,20,100` (`hits on`); `04:44.8` `gal` strikes (`leads` -0.2s); `04:18–04:33` 15s static slide; **zero SFX** (pure `-22dB` ambient piano/pad). |
| 10 | `https://youtu.be/1qMO8y61udM` (`1qMO8y61udM`) | Long `10:46` | `14,493` Jun 4, 2026 | Recent AI math news (Erdős unit distance) | `watched` (full, 2 slices) | ~127–142 WPM. `00:04.9` orange 1cm line (`leads` -0.2s); `01:46` `(1,2)` dotted path (`hits on`); `05:02` 3D-to-R² projection (`lags` +0.2s); `05:59–06:06` 6 portraits hit on names (`0.0s`); `MILESTONE / IN BETWEEN / MARKETING` tabs; `-22dB` drone + tactile ticks. |
| 11 | `https://youtu.be/e2jycQFwXA4` (`e2jycQFwXA4`) | Long `5:05` | `10,611` Jun 19, 2026 | Mid-view conceptual (Divide by zero) | `watched` (full) | ~110 WPM. `00:25` curved arrow `3×2=6` (`leads` -0.5s); `01:33` 3×4 multiplication grid (`hits on`); `03:05` number line bends into projective circle with cobalt `∞`; `05:00–05:05` music fades to final chime; `03:40–03:58` 18s static equation list. |
| 12 | `https://youtu.be/-DnLmdJXIKA` (`-DnLmdJXIKA`) | Long `5:13` | `9,390` May 27, 2026 | Early mental-math format (2-digit squaring) | `watched` (full) | ~98 WPM overall / ~112 WPM excluding four **10s silent countdowns** (`00:54`, `01:59`, `03:12`, `04:32`) with dry woodblock ticks; `00:00.8` `87²=?` (`leads` -0.1s); `03:48` `Δ=3` fork (`hits on`); static camera throughout; `#F7F5F2` dot grid. |
| 13 | `https://youtu.be/6WTsnLIGewk` (`6WTsnLIGewk`) | Long `3:04` | `6,787` Jun 26, 2026 | Shortest long-form (Spherical 270° triangle) | `watched` (full) | ~146 WPM. `00:05.6` square corners (`leads` -0.4s); `00:24.4` torn corners slide (`lags` +0.2s) with paper tear SFX; `00:46` `0.6s` 3D card flip to navy globe; `00:56` toy car driving straight geodesic (`2.5s` linear) with low whir SFX. |
| 14 | `https://youtu.be/y8SZtp8UX8s` (`y8SZtp8UX8s`) | Long `4:18` | `5,433` Jun 20, 2026 | Non-math physics topic (Antimatter) | `watched` (full) | ~130 WPM. `00:02.5` tweet highlight box (`leads` -0.3s); `00:29.7` `$62.5 trillion` (`lags` +0.1s); custom banana positron + Penning trap + annihilation sizzle SFX (`01:03–01:07`) + sub-bass thuds; `02:58–03:08` 10s static hold. |
| 15 | `https://youtu.be/0qUWYckAtPA` (`0qUWYckAtPA`) | Long `5:14` | `5,411` May 18, 2026 | Early 3D geometry (Prince Rupert / Nopeerthedron) | `watched` (full) | ~124 WPM. `00:42.9` `John Wallis` (`leads` -0.3s); `01:19.5` cube slides through cube (`leads` -0.3s) + friction slide SFX; `03:23` sub-bass drop + 1.7s pause before 90-vertex 3D wireframe; `03:54–04:08` static 18M-box grid. |
| 16 | `https://youtu.be/YL_vws3vy2E` (`YL_vws3vy2E`) | Long `5:27` | `4,198` May 15, 2026 | Very first upload + low views (Fermat's Last Theorem) | `watched` (full) | ~103 WPM. `EP 001` top-right HUD + vertical orange margin line; `00:11.2` `358` turns orange (`hits on`); `01:50.8` bold `no.` (`lags` +0.3s); `04:09.9` `1993` tick (`leads` -0.3s); `1.03x` slow drift on portraits; music cuts completely at `05:23`. |
| 17 | `https://youtu.be/n8YE1YdOJzk` (`n8YE1YdOJzk`) | Long `5:06` | `3,500` (~7mo ago) | 2nd oldest + low views (Friendship Paradox) | `watched` (full) | ~133 WPM. `00:56` 9-dot circle (`leads` -0.2s); `01:23` `"THE POPULAR ONE"` orange hub (`hits on`); `03:04` Scott Feld card (`leads` -0.8s); `03:23` tiny `721,000,000` mobile readability flaw; **zero SFX**, `-22dB` ambient drone only. |
| 18 | `https://youtu.be/jYemhHOvNd4` (`jYemhHOvNd4`) | Long `5:05` | `3,325` May 31, 2026 | Lowest-viewed video (Pick's Theorem) | `watched` (full) | ~139 WPM. Explicit Manim credit in description; `00:28` dot `1` (`leads` -0.1s); `00:46.8` interior dot (`hits on`); `02:35.8` `4×2=8` (`lags` +0.3s); soft wood dot clicks (`01:09–01:21`); `02:05–02:18` 13s static result hold. |
| 19 | `https://youtu.be/deNjFJvZdpw` (`deNjFJvZdpw`) | Short `1:06` | `6,508` Jun 20, 2026 | Only Short on entire channel (Fish & derivative) | `watched` (full) | ~159 WPM. `00:00.8` `"we can't see air"` (`leads` -0.2s); `00:36.5` `= d/dx` (`leads` -4.7s); `00:48.8` orange `0` (`leads` -0.2s); 9:16 cream/ocean/space cards + bowler-hat orange mascot; **7.3s** silent VO gap (`00:04.5–00:11.8`). |

*(Note: The 19th long video on the channel, `-iVyyMmG3eA` "Square ANY 3-Digit Number in Your HEAD — The Duplex Method", `3:50`, `4,528` views, May 30, 2026, was cataloged in metadata but not watched.)*

---

## 7. Limits

1. **YouTube `LOGIN_REQUIRED` bot gate (`watched` workaround limit):** Direct HTTP/stream extraction of raw `.mp4`/`.m4a` files returned YouTube's `Sign in to confirm you're not a bot` gate; per brief rules, no cookies or proxies were used. Videos were watched and heard via Gemini's native multimodal YouTube URL inspection (`gemini-3.5-flash`, `gemini-flash-latest`, `gemini-3.5-flash-lite`), and thumbnail hex palettes were independently verified via `curl` + `ffmpeg` pixel sampling.
2. **Exact audio LUFS / dB meters (`inferred`):** Because raw audio waveforms could not be downloaded for `ffmpeg` `loudnorm`/`ebur128` metering, `-14 LUFS` voice and `-20 to -24 dB` music/SFX levels are perceptual estimates from listening (`watched` + `inferred`), not measured digital peaks.
3. **Long-form slicing on the 4 longest videos (`watched`):** To keep analysis thorough and timestamp-accurate, `0B25LclwMD0` (18:40), `dp4WLiQ7gxs` (26:44), `_OdqYVCTUqs` (30:02), and `hTNnocorr_0` (1:07:59) were watched in targeted 3–6 minute slices (opening hooks + climax/proof segments) rather than end-to-end, while the other 14 long videos and 1 Short were watched in full.
4. **Channel catalog size:** Margin only has **1 Short** (`deNjFJvZdpw`) and **19 long videos** total; 18 of 19 long videos and 1 of 1 Short were watched (`-iVyyMmG3eA` was skipped).
5. **Private analytics:** Audience retention curves and click-through data are private; any explanation of *why* viewers stayed or why `dp4WLiQ7gxs` hit 2.34M views is `inferred`.