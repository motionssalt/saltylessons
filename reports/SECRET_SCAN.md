# Public Repository Secret Scan Report (D8)

- **Repository:** `motionssalt/saltylessons` (**PUBLIC**)
- **Scope:** All `648` current tracked files + full git history (`git log --all -p`, including deleted files).
- **Method:** Regex scan for GitHub fine-grained/classic PATs (`github_pat_*`, `ghp_*`, `gho_*`, `ghu_*`, `ghs_*`, `ghr_*`), Cloudflare tokens (`cfat_*`), Cloudflare Account IDs, Google/Gemini keys (`AIza*`), OpenAI-style keys (`sk-*`), Fish Audio / Freesound / Gemini env-var assignments, private key blocks (`BEGIN * PRIVATE KEY`), hardcoded passcode literals, and personal email addresses. All outputs below use placeholders only — **zero secret values are included**.

## Findings Requiring Rotation / Action
- **None inside the repository or its git history.**
  - Checked explicitly against prefixes of the pasted credentials (`GitHub PAT`, `Cloudflare API token`, `Cloudflare Account ID`): **0 occurrences** in current files and **0 occurrences** across the entire git history.
  - Checked all saved prompt documents (`docs/BUILD_PROMPT.md`, `docs/ENGINE_BUILD_PROMPT.md`, `docs/FIX_ROUND_2.md`, `docs/FIX_ROUND_3.md`, `docs/FIX_ROUND_4.md`, `docs/FIX_ROUND_5_PROMPT.md`, `docs/FIX_ROUND_6_PROMPT.md`, `docs/FIX_ROUND_7_PROMPT.md`): **0 real secret values**.

## False Positives Reviewed
| Location | Pattern | Verdict |
|---|---|---|
| `docs/FINDINGS.md:577` | Email-like regex | False positive: `https://<USER>@github.com/...` placeholder git URL (`x-access-token`), not a personal email |
| `reference/motion-skills/iart-showcase.gif` | Email-like regex | False positive: binary GIF bytes |
| `lessons/*/STATE.json` | 32–64 hex strings | SHA-256 content hashes for `docs_read` / `lessonSha256`, not credentials |

## Preventive Recommendation for Victor
Because `motionssalt/saltylessons` is **public** and credentials were pasted directly into chat briefs across build rounds, rotate the following at your convenience after Round 7 closes (even though none were committed to git):
1. `GITHUB_PAT` (fine-grained token scoped to `motionssalt/saltylessons`)
2. `CLOUDFLARE_API_TOKEN` (Pages deploy token)
