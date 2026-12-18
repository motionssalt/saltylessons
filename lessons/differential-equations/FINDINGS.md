# Findings: differential-equations

## Claim review (independent, sympy, 2026-12-18)
- d/dx(A e^{x^2/2}) = x*y; d/dx(A e^{3x^2/2}) = 3x*y; y=3+Ce^{-2x} solves y'+2y=6; y=3+Ce^{-3x} solves y'+3y=9; d/dx(2x)=2; y=Ae^x gives y'=y; y(2)=5 with y=x^2+C gives C=1; y(0)=2 gives A=2. All residuals 0.
- Source brief text is truncated mid-Module 5 ("ST"). Decision: teach Modules 1-5 as supplied; bridge to second-order equations at the close rather than inventing unsupplied content.
- Decision: `length` empty and format `long`: built both long and standalone teaser, as the brief requires a teaser.
- Authoring sandbox can reach github.com; Gemini and rendering happen only in Actions.

## Revision 2 (draft run 50259033319 review)
- Draft r1: long 140.4 s, teaser 39.6 s (below required 60-120 s). Gemini Charon succeeded on all 39 lines, no backup, no robotic fallback.
- Frames: layout clean, but equations rendered small with empty board space. Fix: taller equation boxes; added Module 2 order scene; teaser extended with a slope=2y example and a 5%-growth application (dM/dt=0.05M gives M=M0 e^{0.05t}, verified).

## Revision 3 (draft run 50260075601 review)
- r2: long 155.1 s, teaser 68.2 s (in 60-120 s), loudness -18.6 LUFS, peak -4.8 dBFS. Gemini Charon all lines, no fallback.
- Defect: write lines at the bottom ran into the progress bar. Fixed by clamping to 0.9 of frame height; geometry check for overlaps passes.
- Known weakness: engine renders \ln with a visible gap between l and n (MathJax glyph pen reveal); not changed.

## Approval (draft run 50261008043)
- Long 155.1 s (-18.6 LUFS), teaser 68.2 s (-18.7 LUFS). Frames reviewed across all scenes; approvals recorded in STATE.json with current lesson SHA-256.
- Honest remaining weaknesses: long lesson is ~2.6 min, shorter than the 6-9 min playbook range, because the supplied breakdown was truncated at Module 5; second-order equations are only a bridge. Teaser is top-heavy with empty lower third. Engine \ln glyph gap. Equations are moderate in size.
