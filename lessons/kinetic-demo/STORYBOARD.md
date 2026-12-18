# Storyboard — `kinetic-demo` (Why Dividing by a Fraction Makes Things Bigger)

**Voice:** `sarah` (`933563129e564b19a115bedd57b7406a`, female, Fish Audio `s3-pro-free`) for both `long` and `teaser`. Chosen for bright, curious phrasing and crisp `[curious]` / `[confident]` lifts that match a fast kinetic hook and conceptual aha-moment.

**Theme:** Light cream paper (`#FAF7F2`), dot grid (`#E2DFD7`), charcoal ink (`#1A1A1A`), terracotta (`#E75E2E`) emphasis, cobalt (`#2E50E9`) answers, subtle 3-layer parallax (`0.14×` arcs, `0.38×` dot grid, `1.0×` stage).

**Music:** `curious` ambient bed (auto-ducked `-3 dB` under voice, swells in pauses). Soft tactile foley only (`paper`, `pop`, `tick`, `stroke`, `correct`, `chime`).

---

## Long Format (`1920×1080`)

### Scene 0 — The Surprise Question (`concept: "division-fit"`, `transition: "zoomThrough"`, `camera: "pushIn"`)
- **Metaphor:** `kinetic-question-hook` — kinetic headline framing division as "how many fit inside" before introducing any symbols.
- **Actions:**
  - `kinetic` (`beatPop`, `emphasis: ["bigger", "smaller"]`, `carryId: "div-hero"`): `"Divide by a half — gets BIGGER?"` synced on `"three"`.
  - `kinetic` (`maskSlide`, `emphasis: ["fit", "inside"]`): `"How many fit inside?"` synced on `"question"`.
- **Sound:** `pop` on hook reveal, soft `paper` on second line, `0.45 s` pause before cut.

### Scene 1 — Slice the Ribbon Strips (`concept: "division-fit"`, `transition: "matchCut"`, `camera: "followActive"`)
- **Metaphor:** `ribbon-half-slicer` — three `fractionbar` strips sliced into six equal halves (fresh visual, distinct from prior 5 lessons).
- **Actions:**
  - `kinetic` (`reveal`, `emphasis: ["three", "half"]`, `carryId: "div-hero"`): `"Three strips, sliced in half"`.
  - `visual` `fractionbar` (`cuts: 6`, progressive `shaded: 2 -> 4 -> 6` synced on `"two"`, `"four"`, `"six"`).
  - `kinetic` (`slam`, `emphasis: ["six"]`, `impact: "reveal"`, `accentColor: "#2E50E9"`): `"SIX halves fit inside!"`.
- **Sound:** `stroke` slicing, `tick` on count, `correct` on `"six"`, `0.5 s` cut pause.

### Scene 2 — The Flip Shortcut (`concept: "division-fit"`, `step: true`, `transition: "slideLeft"`, `camera: "static"`)
- **Metaphor:** `flip-tiles-shortcut` — `tiles` blocks physically swap/flip from `1/2` to `2/1` while a **steady working equation** (`steady: true`) locks the rule cleanly.
- **Actions:**
  - `visual` `tiles` (`["3", "÷", "1/2"]` -> highlight & swap into `["3", "×", "2/1"]` synced on `"Change"`, `"Flip"`, `"multiply"`).
  - `equation` (`steady: true`, `\frac{3}{1/2} = 3 \times 2 = 6`) anchored steady below the tiles.
  - `kinetic` (`wave`, `emphasis: ["Flip", "multiply"]`): `"Keep, Change, Flip!"`.
- **Sound:** `paper` tile flip, `stroke` equation write, `chime` at `= 6`, `0.5 s` cut pause.

### Scene 3 — The Big Takeaway (`concept: "division-fit"`, `transition: "matchCut"`, `camera: "pullBack"`)
- **Metaphor:** `fraction-jump-payoff` — bold kinetic closing statement tying tiny fraction -> more copies -> bigger answer (zero banned `KEEP THIS` card).
- **Actions:**
  - `kinetic` (`slam`, `emphasis: ["more", "higher"]`, `accentColor: "#E75E2E"`): `"Tiny fraction = MORE copies"`.
  - `equation` (`steady: true`, `3 \div \frac{1}{2} = 6`) clean final cobalt-framed math anchor.
- **Sound:** `pop` on kinetic reveal, `chime` closing chord.

---

## Teaser Format (`1080×1920`, standalone vertical)

### Scene 0 — Vertical Hook (`concept: "teaser-fit"`, `transition: "zoomThrough"`, `camera: "pushIn"`)
- `kinetic` (`beatPop`, `carryId: "tz-hero"`, `emphasis: ["six", "shrinking"]`): `"3 ÷ 1/2 = SIX?!"`
- `kinetic` (`maskSlide`, `emphasis: ["fit", "inside"]`): `"How many fit inside?"`

### Scene 1 — Count the Halves (`concept: "teaser-fit"`, `transition: "matchCut"`, `camera: "followActive"`)
- `kinetic` (`reveal`, `carryId: "tz-hero"`, `emphasis: ["halves"]`): `"Slice 3 bars in half"`
- `visual` `fractionbar` (`cuts: 6`, `shaded: 2 -> 4 -> 6` synced on `"Two"`, `"Four"`, `"Six"`).

### Scene 2 — Snap the Shortcut (`concept: "teaser-fit"`, `transition: "slideLeft"`, `camera: "pullBack"`)
- `visual` `tiles` (`["3", "÷", "1/2"]` flipping to `["3", "×", "2"]`).
- `equation` (`steady: true`, `3 \times 2 = 6`).
- `kinetic` (`wave`, `emphasis: ["higher"]`): `"More pieces fit — answer climbs!"`
