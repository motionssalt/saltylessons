# Expressive Blueprint — Eigenvectors: The Arrows That Refuse to Turn (`eigen-directions`)

> **Imagination Rule:** Write the best, most beautiful, most expressive version of every beat with **no regard for difficulty**. Do NOT consider how hard it is to build, how long it will take, or what the framework makes easy. Do NOT self-censor, do NOT simplify, and do NOT write "keep simple", "static for now", or "easy version". If you notice yourself writing the easy option, stop and write the ambitious one. Ambition must still serve teaching clarity: working text and equations stay steady and readable, and all length, sync, phone-floor, and clutter rules from earlier rounds apply to the blueprint.

- **Format:** `long` (`1920x1080`)
- **Level:** College or university (Linear Algebra)
- **Signature Voice:** `adrian` (Fish Audio `s3-pro-free`) — calm, deep baritone suits analytical geometric intuition and eigenvalue derivations.
- **Fresh Metaphor:** `rigid-rails-in-elastic-space` (warping drafting grid + compass fan of vectors + steel invariant rails in 3D space — completely fresh versus the last 5 lessons: 3D hill, contraction tiles, car speedometer, fraction ribbons, ladder/turn chips).

---

## Beat-by-Beat Director's Breakdown

### B001 · Hook — "Picture a sheet of graph paper filled with glowing arrows."
- **Concept:** `invariant_arrows` · **Complexity:** `medium` · **Emotion:** `curious` (`medium`)
- **Visuals:** Cream paper `#FAF7F2`. An airy architectural grid snaps alive with crisp charcoal axes (`>= 3 px`) and a radial fan of 8 arrows sprouting sequentially from the origin in cobalt `#2E50E9` and muted slate `#7A7873`. A kinetic headline sweeps `"THE ARROWS"` at top.
- **Camera:** Slow `push` (`1.00 -> 1.06`) centering on the origin as the arrows bloom outward.
- **Motion:** `kineticType` (`maskSlide`), `drawLive` grid rules, `stagger` arrow bloom (`75 ms` apart), `parallax` contour background drift. Feel: precision drafting compass unfurling on heavy vellum.
- **3D:** none yet (establishing clean 2D intuition before leaping into 3D space in B004).
- **Transitions:** In: `fadePaper`. Out: `matchCut` holding the origin grid steady into the transformation.
- **Sound:** Soft `paper` slide on grid draw, ascending quiet `tick` shimmer as arrows sprout; curious ambient bed `-24 dB`.
- **Sync:** `sheet` (`noun`, `-200 ms`) -> grid draws; `arrows` (`noun`, `-200 ms`) -> radial fan blooms.
- **Wow factor:** Radial compass vectors blooming out from the origin like inked needles on an architect's rose.

### B002 · Transformation — "Multiply every point by a matrix, and the whole sheet stretches, tilts, and shears at once. Almost every arrow swings off its original line."
- **Concept:** `invariant_arrows` · **Signature moment:** **yes** · **Complexity:** `extreme` · **Emotion:** `building` (`high`)
- **Visuals:** Ghost dashed tracks stay frozen in muted grey `#7A7873` behind every original arrow. As matrix $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ snaps in, the **entire coordinate grid** smoothly shears and stretches diagonally toward `(2,1)` and `(1,2)`. Ordinary arrows visibly twist **off** their dotted ghost rays, leaving faint rose `#C62845` arc traces showing the angle they swung away.
- **Camera:** `follow` drift toward the upper-right stretched quadrant, subtly zooming in (`1.06 -> 1.10`) so the separation between ghost line and twisted arrow reads unmistakably on a phone.
- **Motion:** `morph` (live 2×2 matrix grid warp via interpolated linear transformation helper!), `secondaryMotion` trailing rose swing arcs, `snap` on matrix lock, `overshoot` on stretched arrow tips. Feel: elastic silk fabric pulled by two diagonal hands.
- **3D:** none (flat matrix grid shear makes the off-track swing crystal clear).
- **Transitions:** In: `matchCut` from B001 grid. Out: `zoomThrough` focusing tightly into the origin intersection.
- **Sound:** Subtle low `stroke` glide matching the elastic stretch; soft `wrong` tick as ordinary arrows drift off track; music builds energy.
- **Sync:** `matrix` (`noun`, `-200 ms`) -> matrix card snaps; `stretches` (`count`, `-50 ms`) -> warp begins; `swings` (`punch`, `+150 ms`) -> rose deviation arcs flash.
- **Wow factor:** Watching the *entire* grid lattice deform continuously while dotted original rays remain rigid underneath exposes which arrows betray their line.

### B003 · The Stubborn Two — "Wait. Freeze the motion and look closely. Two special arrows never leave their tracks. They stay locked on their exact starting line, only stretching longer or shrinking shorter. Those stubborn directions are eigenvectors, and their stretch factor is the eigenvalue."
- **Concept:** `invariant_arrows` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `surprising` (`peak`)
- **Visuals:** Ordinary arrows fade gently to 25% opacity. Two thick invariant tracks blaze in terracotta `#E75E2E` (`y = x`, stretched `3×`) and cobalt `#2E50E9` (`y = -x`, kept at `1×`). The terracotta arrow slides along its exact track out to triple length with crisp ruler ticks `1× -> 2× -> 3×`; the cobalt arrow stays anchored calmly at `1×`. Kinetic words `"EIGENVECTORS"` and `"EIGENVALUE"` stamp beside their tracks (`>= 44 px`).
- **Camera:** `zoom` into the locked terracotta diagonal (`1.10 -> 1.14`), then `pull` smoothly back (`1.14 -> 1.00`) to frame both perpendicular tracks together.
- **Motion:** `snap` freeze on `"Freeze"`, `arcCarry` spotlight sweep, `kineticType` (`slam` with 9% bounce + `5 px / 220 ms` impact shake on `"eigenvectors"`), `overshoot` on the `3×` arrow tip. Feel: vault tumblers clicking sharply onto the exact right notches.
- **3D:** none (sets up the dramatic shift into 3D space next).
- **Transitions:** In: `zoomThrough` from warped grid. Out: `matchCut` lifting the two invariant tracks upright out of the page into 3D space.
- **Sound:** Crisp `hit` on `"Freeze"`, bright `chime` as terracotta locks onto `3×`, gentle `pop` on cobalt `1×`; music swells `+2 dB` on reveal.
- **Sync:** `Freeze` (`punch`, `+150 ms`) -> grey-out & pause; `Two` (`count`, `-50 ms`) -> dual tracks glow; `eigenvectors` (`punch`, `+150 ms`) -> kinetic slam + impact; `eigenvalue` (`noun`, `-200 ms`) -> `3×` badge locks.
- **Wow factor:** The instant the noisy grid fades back and the two stubborn vectors blaze like iron railroad tracks through the shear.

### B004 · Leap to 3D — "Move from flat paper into three-dimensional space. Imagine a tilted cloud of basis vectors anchored at the origin, pointing out in different directions."
- **Concept:** `three_d_axes` · **Complexity:** `high` · **Emotion:** `curious` (`medium`)
- **Visuals:** The canvas opens into a sunlit 3D Three.js stage (`scene3d`, `shape: "vectors"`). A constellation of crisp 3D vectors radiates from the origin inside muted wireframe axes (`x`, `y`, `z` clamped inside safe margins at `>= 44 px`). Ordinary arrows sit in slate/cobalt; two signature axes glow terracotta `#E75E2E` and cobalt `#2E50E9`.
- **Camera:** Dramatic `orbit` (`-35° -> +28°`) and `tilt` (`18° -> 32°`) lifting off flat paper into three-quarter studio space.
- **Motion:** `morph` (paper plane -> spatial volume), `parallax` floating horizon grid, smooth orbital easing. Feel: camera crane lifting over a museum sculpture of brass arrows.
- **3D:** `{ object: "3D cloud of 6 origin-anchored basis and eigenvector arrows", material: "Matte studio arrows with crisp directional light and thin reference axes", action: "Orbits steadily from flat tilt into 3/4 space while arrows extend from the origin", angle: "Azimuth -35 deg to +28 deg, elevation 18 deg to 32 deg", why3dBeats2d: "Depth separates overlapping vectors in three dimensions so learners can see an ordinary arrow twisting sideways out of any single flat plane." }`
- **Transitions:** In: `zoomThrough` lifting off the 2D tracks. Out: `carry` keeping the exact 3D scene alive.
- **Sound:** Soft rising `stroke` as the camera lifts into 3D; ambient bed shifts warm and spacious.
- **Sync:** `three-dimensional` (`noun`, `-200 ms`) -> camera crane rises; `anchored` (`noun`, `-200 ms`) -> origin halo locks.
- **Wow factor:** Leaving the flat sheet entirely so vectors occupy tangible sunlit volume with real perspective depth.

### B005 · 3D Pull & Steel Rails — "As the linear map pulls the space open, ordinary arrows twist sideways through the air and leave their starting lines behind. Only the eigenvector axes remain rigid steel rails pointing straight through the distortion from every viewing angle."
- **Concept:** `three_d_axes` · **Signature moment:** **yes** · **Complexity:** `extreme` · **Emotion:** `surprising` (`peak`)
- **Visuals:** Inside the same 3D space, the `vectors` scene animates `vectorScale` / **live 3D linear deformation** (ordinary vectors swing through 3D arcs off their faded ghost lines; the terracotta eigenvector extends straight out to `1.8×` along its rigid rail, and the cobalt eigenvector holds cleanly along its orthogonal rail). A clean bold caption `"RIGID RAILS"` grounds the bottom above the safe zone.
- **Camera:** Sweeping `orbit` (`+28° -> +78°`) while `pull` zooms gently (`5.4 -> 4.6`) to inspect the invariant rail straight down its length as ordinary arrows veer sideways past it.
- **Motion:** `morph` (live interpolated 3D arrow distortion), `drawLive` rigid axis highlight, `secondaryMotion` ghost baseline fade, `kineticType` (`reveal`) on caption. Feel: steel girder standing rock-steady inside rushing wind ribbons.
- **3D:** `{ object: "Animated 3D eigenvector rails with distorting ordinary vectors", material: "High-contrast terracotta & cobalt arrows against translucent slate ghost rays", action: "Stretches space while orbiting around the invariant rails so learners watch off-axis arrows peel away in true 3D", angle: "Azimuth +28 deg to +78 deg, distance 5.4 to 4.6", why3dBeats2d: "Only true 3D rotation lets you verify visually that the steel rail never leaves its line from every viewing angle while ordinary arrows bend out of plane." }`
- **Transitions:** In: `carry` directly from B004. Out: `slideLeft` settling back to crisp cream paper for the algebra proof.
- **Sound:** Soft gliding `stroke` during spatial pull, crisp `chime` when `"rigid steel rails"` locks; music swells cleanly then settles.
- **Sync:** `pulls` (`count`, `-50 ms`) -> deformation runs; `twist` (`punch`, `+150 ms`) -> off-axis arrows diverge; `steel rails` (`noun`, `-200 ms`) -> invariant axes brighten.
- **Wow factor:** Orbiting around a spinning 3D cloud of distorting arrows while one bold terracotta shaft never wobbles a single degree.

### B006 · Real-World Connection — "That is why rotating bodies, vibrating bridges, and principal axes all live along eigenvectors."
- **Concept:** `three_d_axes` · **Complexity:** `medium` · **Emotion:** `calm` (`medium`)
- **Visuals:** Three crisp open editorial callouts stagger left-to-right across the wide cream canvas — kinetic words `"SPINNING BODIES"`, `"VIBRATING BRIDGES"`, `"PRINCIPAL AXES"` anchored by minimalist terracotta/cobalt ticks (no heavy cards, generous whitespace).
- **Camera:** Gentle `pan` left-to-right following each example as it lands.
- **Motion:** `kineticType` (`beatPop`), `stagger` (`120 ms` offsets), `secondaryMotion` subtle vertical float. Feel: clean museum wall placards lighting up one by one.
- **3D:** none (clean breather between 3D climax and algebra derivation).
- **Transitions:** In: `slideLeft`. Out: `wipe` sweeping paper clean for the worked matrix calculation.
- **Sound:** Three soft muted `pop` cues synchronized to each phrase; calm bed `-25 dB`.
- **Sync:** `rotating` (`noun`, `-200 ms`) -> first label; `vibrating` (`noun`, `-200 ms`) -> second; `principal` (`noun`, `-200 ms`) -> third.
- **Wow factor:** A calm rhythmic breath with generous negative space resetting attention before the math step.

### B007 · Worked Setup — "Take the matrix with top row two and one, and bottom row one and two. To catch the arrows that refuse to turn, we solve A times v equals lambda times v."
- **Concept:** `worked_eigenvalues` · **Complexity:** `medium` · **Emotion:** `calm` (`medium`)
- **Visuals:** Large crisp MathJax equation (`>= 72 px`, `steady: true`) writes glyph-by-glyph:
  `A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}` on top-left, then `A\mathbf{v} = \lambda\mathbf{v}` centered right with a terracotta underline beneath `\lambda`.
- **Camera:** `push` gently (`1.00 -> 1.04`) keeping every matrix entry crisp and unclipped.
- **Motion:** `editorial` steady math write, `drawLive` glyph reveal with glowing pen tip, `snap` underline under `\lambda`. Feel: fountain pen writing a textbook equation directly onto rag paper.
- **3D:** none (working equations stay flat, steady, and razor sharp).
- **Transitions:** In: `wipe`. Out: `matchCut` anchoring `A\mathbf{v} = \lambda\mathbf{v}` as it transforms into the determinant step.
- **Sound:** Quiet `stroke` during equation draw, soft `paper` slide on underline; music ducks to `-26 dB` for focus.
- **Sync:** `matrix` (`noun`, `-200 ms`) -> matrix draws; `equals` (`count`, `-50 ms`) -> `Av = \lambda v` writes.
- **Wow factor:** Ink-stroke pen tip gliding glyph-by-glyph through crisp display matrix notation.

### B008 · Determinant Step — "Subtract lambda from the diagonal and set the determinant to zero. That gives two minus lambda squared minus one equals zero."
- **Concept:** `worked_eigenvalues` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `building` (`high`)
- **Visuals:** Previous equation parks smoothly top-left (`dim 30%`). Below it, `\det\begin{pmatrix} 2-\lambda & 1 \\ 1 & 2-\lambda \end{pmatrix} = 0` appears with terracotta focus rings highlighting the diagonal `(2-\lambda)` entries, then carries cleanly into `(2-\lambda)^2 - 1 = 0` (`>= 68 px`, `steady: true`).
- **Camera:** `follow` down gently toward the newly revealed determinant row so phone viewers never squint.
- **Motion:** `arcCarry` parking previous row, `drawLive` diagonal highlight, `editorial` steady equation line, `bounce` on zero lock. Feel: careful algebraic choreography where every term keeps its place.
- **3D:** none (steady readable derivation).
- **Transitions:** In: `matchCut` carrying the matrix. Out: `matchCut` sliding cleanly into factoring.
- **Sound:** Quiet `pencil` tick on each diagonal term, soft `stroke` on determinant equation.
- **Sync:** `diagonal` (`noun`, `-200 ms`) -> diagonal highlight circle; `squared` (`count`, `-50 ms`) -> `(2-\lambda)^2 - 1 = 0` lands.
- **Wow factor:** Diagonal entries visibly glow in terracotta right as they drop into the squared determinant expression.

### B009 · Factor & Solve — "Factor it cleanly: three minus lambda times one minus lambda equals zero. So the eigenvalues are lambda equals three and lambda equals one."
- **Concept:** `worked_eigenvalues` · **Complexity:** `medium` · **Emotion:** `triumphant` (`high`)
- **Visuals:** `(3-\lambda)(1-\lambda) = 0` writes cleanly (`steady: true`), followed immediately by two bold cobalt answer callouts `\lambda_1 = 3` and `\lambda_2 = 1` with a crisp cobalt sweep rule underneath (`>= 72 px`).
- **Camera:** `pull` subtly (`1.04 -> 1.00`) revealing the complete three-line proof cleanly stacked with `> 50%` whitespace.
- **Motion:** `editorial` steady factor line, `bounce` (10% overshoot) on final eigenvalues, `particleBurst` minimal accent dots on `\lambda_1=3, \lambda_2=1`. Feel: crisp brass stamp confirming the exact solution.
- **3D:** none (clean proof payoff).
- **Transitions:** In: `matchCut`. Out: `zoomThrough` connecting the numbers `3` and `1` straight back to the stretching diagram!
- **Sound:** Crisp `correct` chime on `"three"`, soft confirming `pop` on `"one"`; music lifts gently.
- **Sync:** `Factor` (`noun`, `-200 ms`) -> factored row writes; `three` (`count`, `-50 ms`) -> `\lambda_1=3`; `one` (`count`, `-50 ms`) -> `\lambda_2=1`.
- **Wow factor:** Clean three-step ladder landing on twin cobalt eigenvalues with effortless symmetry.

### B010 · Geometric Payoff — "Now step back and watch those two numbers come alive on the grid. Lambda equals three stretches the diagonal direction to triple its original length, while staying glued to the same straight track. Lambda equals one leaves the opposite diagonal completely untouched at its exact starting size."
- **Concept:** `geometric_payoff` · **Signature moment:** **yes** · **Complexity:** `high` · **Emotion:** `triumphant` (`peak`)
- **Visuals:** Returns to the custom **matrix grid warp visual** — now stripped clean to just the two perpendicular diagonal axes! The terracotta diagonal expands cleanly along `y = x` to a bold `3×` ruler callout (`\lambda = 3`), while the cobalt diagonal along `y = -x` holds calm and steady at `1×` (`\lambda = 1`).
- **Camera:** `push` slowly (`1.00 -> 1.08`) sweeping diagonally along the `3×` stretch arrow, then `pull` back framing both perpendicular lines as one balanced cross.
- **Motion:** `morph` (live diagonal stretch from `1×` to `3×`), `kineticType` (`wave`) on `"TRIPLE"`, `overshoot` on tip snap, `secondaryMotion` glowing scale ticks. Feel: measuring tape zinging crisply to `3×` and stopping dead on the mark.
- **3D:** none (orthogonal 2D payoff directly mirrors B002–B003!).
- **Transitions:** In: `zoomThrough` from the algebraic values `3` and `1`. Out: `matchCut` holding the cross steady for the closing insight.
- **Sound:** Sliding `paper` ruler zip + soft `chime` at `3×`; calm `tick` on `1×`; music reaches warm resolve chord.
- **Sync:** `three` (`count`, `-50 ms`) -> terracotta shoots to `3×`; `one` (`count`, `-50 ms`) -> cobalt locks at `1×`.
- **Wow factor:** Algebra and geometry snap together in full circle — the abstract numbers `3` and `1` physically become the exact stretches on the screen.

### B011 · Closing Insight — "When you know those two secret axes, a messy matrix becomes pure, simple stretching along two perpendicular lines you can picture in one glance."
- **Concept:** `geometric_payoff` · **Complexity:** `low` · **Emotion:** `reflective` (`calm`)
- **Visuals:** Open cream canvas holding the serene perpendicular cross (`3×` terracotta, `1×` cobalt) at center-left while bold kinetic typography `"PURE STRETCHING"` lands calmly beside it (`>= 48 px`), fading out gracefully on breathing space.
- **Camera:** Gentle `pull` (`1.04 -> 1.00`) exhaling into wide paper margins.
- **Motion:** `kineticType` (`reveal`), `editorial` calm settle, `parallax` ambient drift. Feel: closing cover of a classic mathematics monograph.
- **3D:** none (quiet reflective close).
- **Transitions:** In: `matchCut`. Out: `fadePaper` soft tail into silence.
- **Sound:** Music resolves warmly and fades gently out over the final beat; no foley clutter.
- **Sync:** `pure` (`punch`, `+150 ms`) -> kinetic phrase settles cleanly.
- **Wow factor:** Quiet geometric clarity — one messy 2×2 matrix distilled forever into two perpendicular glowing lines.
