# Findings: differential-equations

## Claim review (independent, sympy, 2026-12-18)
- d/dx(A e^{x^2/2}) = x*y; d/dx(A e^{3x^2/2}) = 3x*y; y=3+Ce^{-2x} solves y'+2y=6; y=3+Ce^{-3x} solves y'+3y=9; d/dx(2x)=2; y=Ae^x gives y'=y; y(2)=5 with y=x^2+C gives C=1; y(0)=2 gives A=2. All residuals 0.
- Source brief text is truncated mid-Module 5 ("ST"). Decision: teach Modules 1-5 as supplied; bridge to second-order equations at the close rather than inventing unsupplied content.
- Decision: `length` empty and format `long`: built both long and standalone teaser, as the brief requires a teaser.
- Authoring sandbox can reach github.com; Gemini and rendering happen only in Actions.
