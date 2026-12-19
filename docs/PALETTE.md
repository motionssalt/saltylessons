# SaltyLessons Palette — DNYX-Inspired Light & Dark System (D4)

> **Default, not a cage.** Every scene may leave the default base for dark focus scenes, colour floods, split light/dark panes, or per-lesson subject accents whenever the blueprint calls for it. Nothing in the gate rejects a colour choice — only **phone readability & contrast of active working text** is enforced.

## Source Grounding (`research/dnyx/DNYX_STYLE_REPORT.md`)
From Dimension 8 and Recipe 41 of the DNYX style report:
- Alternating clean **light** canvas and **near-black** luminous stage (`#111114` / `#151517`).
- Punchy project-specific accents (orange `#FF7038`, clear blue `#427BFF`, mint `#65D79D`), pure crisp white cards (`#FAFAFA` / `#FFFFFF`), and luminous white-on-dark glow endings.
- **Change from Rounds 3–6:** Victor requested a clean **pale** default base — *not* the old warm milky cream (`#FAF7F2`). We use crisp cool-neutral pale `#F4F5F7`.

## Light Base (Default)
| Token | Hex | Role |
|---|---|---|
| `bg` / `navy` | `#F4F5F7` | Clean pale canvas (never milky yellow cream) |
| `navyDeep` | `#E8EAEE` | Subtle radial edge |
| `glow` | `#FAFAFA` | Centre lift / pure white highlight |
| `surface` | `#FFFFFF` | Physical UI cards, pills, trays lifted off canvas |
| `surface2` | `#ECEEF2` | Recessed panes, secondary chips |
| `dot` | `#D5D8DF` | Subtle dot / architectural grid |
| `line` | `#DCDEE4` | Hairline borders, progress track |
| `ink` | `#151517` | Primary ink (report near-black) |
| `muted` | `#5C606A` | Secondary labels & metadata |
| `gold` (primary accent) | `#FF7038` | Focus highlights, brackets, active indicators |
| `goldText` | `#B83E12` | Accessible small accent text on pale base |
| `teal` (secondary accent) | `#427BFF` | Verified answers, selections, links, trajectories |
| `mint` | `#65D79D` | Glow / positive highlight accent |
| `green` | `#167449` | High-contrast valid/positive text on pale base |
| `rose` | `#E5484D` | Errors, strikes, contradictions |

## Dark Focus & Luminous End Stage
| Token | Hex | Role |
|---|---|---|
| `bg` / `navy` | `#111114` | Report Recipe 41 luminous studio black |
| `navyDeep` | `#09090B` | Deep outer vignette |
| `glow` | `#1E2028` | Subtle ambient lift |
| `surface` | `#1A1B20` | Dark cards & sidebars |
| `surface2` | `#22242C` | Active dark rows / trays |
| `dot` | `#2A2D38` | Dark dot map / matrix |
| `line` | `#2F323D` | Dark hairlines |
| `ink` | `#FAFAFA` | Crisp luminous foreground text |
| `muted` | `#9BA1AE` | Secondary dark-mode labels |
| `gold` / `teal` / `mint` / `rose` | `#FF7038` / `#427BFF` / `#65D79D` / `#FF6B70` | Emissive glow accents |

## Glow Behaviour (Focus Moments & Closing Tags)
- On dark `#111114` stages, duplicate the highlighted shape/text core above soft blur layers (`8–24 px` Gaussian blur at `0.18–0.42` alpha) in `#FAFAFA` or the active accent colour.
- Use glow as **punctuation** — when the whole stage goes dark and one element glows, the contrast alone carries the teaching moment.

## Per-Lesson Accent Presets (Optional)
Set `"accent": "<preset>"` in `lesson.json` (or override per scene with `scene.accent`):
- `orangeBlue` *(default)*: primary `#FF7038`, secondary `#427BFF`, glow `#FF7038` — general / CS / engineering
- `electricMint`: primary `#427BFF`, secondary `#65D79D`, glow `#65D79D` — math / data / proofs
- `emberGold`: primary `#FF7038`, secondary `#F59E0B`, glow `#FFB020` — physics / energy / history
- `violetCyan`: primary `#7C5CFF`, secondary `#06B6D4`, glow `#22D3EE` — linguistics / parsing / abstract theory
- `emeraldSlate`: primary `#10B981`, secondary `#3B82F6`, glow `#34D399` — biology / systems / ecology
- `crimsonInk`: primary `#F43F5E`, secondary `#427BFF`, glow `#FB7185` — literature / rhetoric / contrasts
