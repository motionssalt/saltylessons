# Expressive Blueprint — Similes & Metaphors: Painting Pictures With Words (`simile-metaphor-spark`)

> **Imagination Rule:** Write the best, most beautiful, most expressive version of every beat with **no regard for difficulty**. Do NOT consider how hard it is to build, how long it will take, or what the framework makes easy. Do NOT self-censor, do NOT simplify, and do NOT write "keep simple", "static for now", or "easy version". If you notice yourself writing the easy option, stop and write the ambitious one. Ambition must still serve teaching clarity: working text stays steady and readable, and all length, sync, phone-floor, and clutter rules from earlier rounds apply to the blueprint.

- **Format:** `long` (`1920x1080`)
- **Level:** Primary school (English / Figurative Language)
- **Signature Voice:** `sarah` (Fish Audio `s3-pro-free`) — warm, clear, expressive pacing tailored to young readers discovering imagery.
- **Fresh Metaphor:** `comparison-bridge-and-spotlight` (two open illustrated word cards linked across a live-drawn golden **bridge arch** stamped `"LIKE"` / `"AS"`, which then physically **snaps and fuses** together under a **transformation spotlight beam** into a single metaphor spark — completely fresh versus recent lessons: matrix warp grid, 3D hill, contraction tiles, car speedometer, fraction ribbons, ladder/chips).

---

## Beat-by-Beat Director's Breakdown

### B001 · Hook — "A plain sentence simply tells you what happened. Watch it suddenly come alive when we paint with a vivid comparison."
- **Concept:** `plain_vs_simile` · **Complexity:** `medium` · **Emotion:** `curious` (`medium`)
- **Visuals:** Cream paper `#FAF7F2`. A quiet charcoal sentence `"The runner was fast."` opens cleanly at center; on `"come alive"`, vibrant terracotta spark streaks radiate gently around the words as kinetic headline `"PAINT WITH WORDS"` sweeps across the top.
- **Camera:** Slow `push` (`1.00 -> 1.06`) inviting young readers into the story.
- **Motion:** `kineticType` (`maskSlide`), `drawLive` ink rule, `stagger` gentle word lift, `parallax` dot-grid drift. Feel: opening a freshly inked picture book page.
- **3D:** none yet (warm 2D storybook opening before our 3D fusion reveal in B004).
- **Transitions:** In: `fadePaper`. Out: `matchCut` splitting the plain sentence left/right to make room for the comparison bridge.
- **Sound:** Soft `paper` turn on open, gentle `chime` shimmer on `"alive"`; playful curious ambient bed `-24 dB`.
- **Sync:** `plain` (`noun`, `-200 ms`) -> flat grey sentence appears; `alive` (`punch`, `+150 ms`) -> terracotta energy highlight pops.
- **Wow factor:** A dull grey sentence literally igniting into warm editorial color the moment comparison enters.

### B002 · Simile Bridge — "Say the runner moved like lightning. Notice that magic bridge word, like. A simile builds a glowing arch between two very different things using like or as, so your brain sees both pictures side by side without confusing them."
- **Concept:** `plain_vs_simile` · **Signature moment:** **yes** · **Complexity:** `extreme` · **Emotion:** `playful` (`high`)
- **Visuals:** Two open editorial medallions rest across the cream stage: `"RUNNER"` (cobalt `#2E50E9`) on the left and `"LIGHTNING"` (terracotta `#E75E2E`) on the right. On `"like"`, a tall **live-drawn suspension arch bridge** arcs smoothly from `"RUNNER"` to `"LIGHTNING"` with a crisp keystone badge reading **`LIKE`** (`>= 44 px`). Subtle dashed sightlines keep both images clearly distinct side by side.
- **Camera:** Gentle `follow` pan left-to-right tracing the glowing arch as it builds from `"RUNNER"` to `"LIGHTNING"`, then `pull` slightly out (`1.06 -> 1.00`) framing the whole bridge.
- **Motion:** `morph` (animated bridge arch + keystone stamp via new reusable `ComparisonBridge` generator!), `drawLive` suspension cables, `bounce` on `"LIKE"` keystone landing, `secondaryMotion` glowing pulse along the arch. Feel: miniature wooden toy bridge arching effortlessly over a painted stream.
- **3D:** none (flat side-by-side bridge makes the `"two pictures kept separate"` idea unmistakably clear).
- **Transitions:** In: `matchCut`. Out: `slideLeft` carrying the bridge motif into a second vivid simile.
- **Sound:** Soft gliding `stroke` as the arch sweeps across, cheerful `pop` as `"LIKE"` locks at peak, soft `tick` on suspension lines.
- **Sync:** `lightning` (`noun`, `-200 ms`) -> right medallion lights; `bridge` (`noun`, `-200 ms`) -> arch spans across; `simile` (`punch`, `+150 ms`) -> kinetic `"SIMILE"` stamp pops overhead.
- **Wow factor:** Watching the word `"LIKE"` physically act as a glowing suspension bridge keystone connecting two separate picture worlds.

### B003 · Second Simile — "Her laugh sparkled as bright as morning water. Two vivid images linked across a friendly bridge."
- **Concept:** `plain_vs_simile` · **Complexity:** `medium` · **Emotion:** `calm` (`medium`)
- **Visuals:** The same `ComparisonBridge` smoothly swaps to `"LAUGH"` (left, cobalt) and `"WATER"` (right, terracotta) linked by an **`AS`** keystone badge, showing both bridge words (`LIKE` / `AS`) belong to the simile family.
- **Camera:** `pan` gently across the arch from `"LAUGH"` to `"WATER"`.
- **Motion:** `arcCarry` smooth label transition, `drawLive` sparkling ripple dots along the arch, `kineticType` (`wave`) on `"AS"`. Feel: morning sun skipping gently across water ripples.
- **3D:** none (reinforces simile bridge pattern gently before breaking it!).
- **Transitions:** In: `slideLeft`. Out: `zoomThrough` diving straight into the keystone right before snapping it open!
- **Sound:** Soft `paper` flip on swap, delicate `chime` on `"water"`.
- **Sync:** `laugh` (`noun`, `-200 ms`) -> left label sets; `bright` (`punch`, `+150 ms`) -> keystone `"AS"` pops bright.
- **Wow factor:** Smoothly proving that switching `"LIKE"` to `"AS"` keeps the exact same friendly two-picture bridge intact.

### B004 · Snap Into 3D Fusion — "Now dare to snap away the bridge. Watch what happens in three-dimensional space when we pull the words straight together with no like and no as. The runner is a bolt of lightning."
- **Concept:** `metaphor_fuse` · **Signature moment:** **yes** · **Complexity:** `extreme` · **Emotion:** `surprising` (`peak`)
- **Visuals:** First, the flat bridge lifts into a sunlit **3D Three.js stage** (`scene3d`, `shape: "vectors"`): two bright glowing idea rays (cobalt `"RUNNER"` ray and terracotta `"LIGHTNING"` ray) hover apart at an angle in real perspective depth. As narration says `"pull the words straight together"`, the two rays **swing smoothly inward through 3D space** (`matrixT: 0 -> 1`) until they merge collinearly into **one radiant bolt vector**, crowned by kinetic slam `"RUNNER = LIGHTNING"` (`>= 48 px`).
- **Camera:** Dramatic `orbit` (`-32° -> +45°`) and `push` (`camDist: 5.0 -> 4.35`) sweeping right into the moment the two separate axes fuse into one beam.
- **Motion:** `morph` (live 3D vector convergence), `snap` lock on fusion, `kineticType` (`slam` with gentle `5 px / 220 ms` impact shake on `"bolt"`), `parallax` floating horizon grid. Feel: two sunlit stage spotlights sweeping together until they ignite one blazing beam.
- **3D:** `{ object: "Two distinct 3D vector rays representing runner and lightning converging into one fused beam", material: "Matte studio terracotta and cobalt 3D shafts with clean directional light", action: "Orbits from -32 to +45 deg while matrixT interpolates the separate rays collinearly into one unified bolt", angle: "Azimuth -32 to +45 deg, elevation 20 to 30 deg, distance 5.0 to 4.35", why3dBeats2d: "Depth makes the transition from two separate angled objects to one unified collinear beam dramatically tangible from every viewing angle." }`
- **Transitions:** In: `zoomThrough` off the snapped bridge. Out: `matchCut` settling the fused beam cleanly onto warm cream paper.
- **Sound:** Crisp `hit` on `"snap"`, gliding `stroke` during 3D fusion, bright `correct` chime when `"bolt"` locks; music swells `+2.5 dB`!
- **Sync:** `snap` (`punch`, `+150 ms`) -> crisp impact beat; `three-dimensional` (`noun`, `-200 ms`) -> 3D stage orbits open; `together` (`count`, `-50 ms`) -> rays converge into one; `bolt` (`punch`, `+150 ms`) -> kinetic slam!
- **Wow factor:** Literally watching two separate 3D idea shafts collapse through air into one glowing bolt of lightning.

### B005 · Metaphor Definition — "That bold leap is a metaphor. Instead of keeping two pictures side by side, a metaphor fuses them together into one unforgettable beam of light, turning an ordinary everyday moment directly into something vivid, surprising, and extraordinary."
- **Concept:** `metaphor_fuse` · **Complexity:** `high` · **Emotion:** `triumphant` (`high`)
- **Visuals:** Returns to the custom **`ComparisonBridge`** helper in **fused spotlight mode** (`fuse: 1`, `bridge: 0`): the dashed arch is completely vanished, the two medallions slide together directly overlapping under one luminous terracotta spotlight cone radiating straight down over **`"METAPHOR"`** (`>= 52 px`, bold display italic).
- **Camera:** Gentle `pull` (`1.06 -> 1.00`) letting the glowing fused medallion breathe with generous cream margins.
- **Motion:** `morph` (`bridge -> fuse` sliding medallions together), `kineticType` (`reveal`), `overshoot` on spotlight flare, `secondaryMotion` subtle warm glow breath. Feel: theater spotlight clicking straight onto center stage for the big reveal.
- **3D:** none (clean flat payoff framing the fused metaphor directly).
- **Transitions:** In: `matchCut`. Out: `wipe` clearing the stage cleanly for the worked sentence test.
- **Sound:** Soft `chime` on `"metaphor"`, gentle `paper` slide as medallions lock; warm resolve underscore.
- **Sync:** `metaphor` (`punch`, `+150 ms`) -> kinetic title lands; `fuses` (`count`, `-50 ms`) -> medallions glide together under spotlight.
- **Wow factor:** Seeing the exact same bridge widget physically lose its gap and merge under one bold theater beam.

### B006 · Worked Step Test — "Let us test a new sentence: the classroom was a buzzing beehive. Scan carefully for like or as. Neither word is hiding inside. Because the bridge is completely gone, this sentence fuses classroom and beehive directly, making it a pure metaphor."
- **Concept:** `test_sentence` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `building` (`high`)
- **Visuals:** Steady editorial test sentence across top (`>= 50 px`, `steady: true`): `"The classroom was a buzzing beehive."` A cobalt search scan sweeps smoothly underneath checking for `"like"` / `"as"`. Both badge checks (`"like?"`, `"as?"`) get crisp rose `X` cross-outs (`#C62845`), and beneath it the `ComparisonBridge` snaps straight into fused mode: `"CLASSROOM"` + `"BEEHIVE"` locked under one spotlight -> kinetic stamp **`"PURE METAPHOR"`**!
- **Camera:** Gentle `follow` down from the scanned sentence to the fused verdict below so young readers follow every step effortlessly.
- **Motion:** `editorial` steady test sentence, `drawLive` scan underline, `snap` rose crosses on missing bridge words, `morph` fused verdict medallions, `bounce` on `"PURE METAPHOR"`. Feel: magnifying detective stamp locking onto the right clue.
- **3D:** none (working test sentence stays flat, crisp, and razor sharp).
- **Transitions:** In: `wipe`. Out: `slideLeft` carrying the two modes into a joyful side-by-side summary.
- **Sound:** Soft `pencil` scan sweep, two subtle `wrong` ticks when `"like"` and `"as"` aren't found, bright `correct` chime on `"pure metaphor"`.
- **Sync:** `beehive` (`noun`, `-200 ms`) -> test sentence completes; `Neither` (`count`, `-50 ms`) -> rose crosses confirm missing bridge words; `metaphor` (`punch`, `+150 ms`) -> `"PURE METAPHOR"` locks!
- **Wow factor:** Watching the two-second bridge scan eliminate `"like"` and `"as"` live and snap straight to the right answer.

### B007 · Pick Your Spark — "Whenever you write, pick the tool that fits your mood. Use a simile with like or as when you want a gentle, playful hint. Use a bold metaphor when you want one picture to leap straight into another."
- **Concept:** `choose_your_spark` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `playful` (`high`)
- **Visuals:** Clean split-stage editorial showcase comparing BOTH live widgets side by side: left column shows the arched **`SIMILE`** bridge (`"LIKE / AS"` badge glowing cobalt `#2E50E9`, `>= 42 px`); right column shows the fused **`METAPHOR`** spotlight cone glowing terracotta `#E75E2E` (`>= 42 px`).
- **Camera:** Subtle `pan` gently left on `"simile"` and right on `"metaphor"`, ending centered with `pull` framing both tools symmetrically.
- **Motion:** `stagger` dual reveal, `secondaryMotion` gentle hover breath on active spotlight/arch, `kineticType` (`beatPop`). Feel: artist choosing cleanly between a fine watercolor brush and a bold palette knife.
- **3D:** none (clean side-by-side comparison reads best flat).
- **Transitions:** In: `slideLeft`. Out: `matchCut` holding clean calm symmetry into the closing line.
- **Sound:** Soft `pop` on `"simile"`, warm `chime` on `"metaphor"`; cheerful resolving bed.
- **Sync:** `simile` (`noun`, `-200 ms`) -> left bridge highlights; `metaphor` (`noun`, `-200 ms`) -> right spotlight flares.
- **Wow factor:** Both visual inventions from the whole lesson glowing together in effortless left-right balance.

### B008 · Warm Close — "Both tools turn quiet, flat grey sentences into bright moving pictures that your readers can truly feel and remember long after the last line fades gently away from the page."
- **Concept:** `choose_your_spark` · **Complexity:** `low` · **Emotion:** `reflective` (`calm`)
- **Visuals:** Open cream canvas holding the warm kinetic closing line `"BRIGHT MOVING PICTURES"` (`>= 52 px`) framed by generous margins and quiet terracotta/cobalt spark dots fading softly into silence.
- **Camera:** Gentle `pull` (`1.04 -> 1.00`) exhaling softly across the blank page.
- **Motion:** `kineticType` (`reveal`), `editorial` calm settle, `parallax` ambient drift. Feel: closing the back cover of a favorite storybook with a smile.
- **3D:** none (quiet reflective close).
- **Transitions:** In: `matchCut`. Out: `fadePaper` soft tail into silence.
- **Sound:** Music swells warmly once then fades gently out to silence; no foley clutter.
- **Sync:** `bright` (`punch`, `+150 ms`) -> kinetic closing line illuminates warmly.
- **Wow factor:** Calm generous whitespace letting young writers imagine their very first simile or metaphor.
