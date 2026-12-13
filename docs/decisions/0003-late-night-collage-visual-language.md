# 0003 — Late-night collage visual language (adapted, not cloned)

Status: superseded by [0007](0007-poster-sheet-redesign-v2.md) for the visual layer, itself superseded by [0008](0008-monochrome-paper-ink-v3.md) (the "adapted, not cloned" principle and the photography/content decisions remain)
Date: 2026-12-10

## Context

Mell is a lounge bar and billiard club in Volkovysk: red and green cloth billiard tables, near-black walls, warm tungsten and neon light, gold logo mark, cream paper. Its website needs a visual direction that is recognisable, editorial and clearly not a generic local-business template. The team studied the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) — a social-first billiard-club concept built on a collage layout, oversized blobby display lettering, stickers and starbursts, duotone photography, handwritten annotations and ticker marquees — as an external reference for energy and composition. It is a design concept for a different club, not Mell's own work.

## Decision

Adopt the _collage grammar_ but build Mell's own world: near-black billiard ink (`#0a090b`), billiard red (`#d8232f`), tungsten gold (`#e9a13b`) and cream type (`#f4ebdd`); Unbounded display, Golos Text body, Caveat annotations, JetBrains Mono labels. Reference elements are adapted rather than copied: starbursts, sticker chips, marquee strips, oversized mono indices, rotated photo frames with hairline borders and red offset shadows, grain overlay. The pink palette, blobby lettering and duotone treatment of the reference are deliberately rejected; Mell uses its own red/gold palette, local venue photography and readable type. The UI has no green or blue hues (the room's green cloth appears only in photography), no multi-hue gradients and no glow except the defined red/gold glows.

## Consequences

- The site reads as a late-night billiard room, distinct from the reference and from local competitors.
- The art direction is enforceable: tokens live in `src/styles/tokens.css`, primitives in `src/styles/components.css`, and section CSS Modules may not invent new hues.
- Collage elements cost layout work — rotated frames and overlapping stickers need explicit responsive rules to avoid overflow, and animation must respect `prefers-reduced-motion`.
- Photography must carry the mood: desaturated warm venue images are curated from the venue's own feed instead of generated or stock imagery.
- The direction is documented in [docs/design](../design) and summarised in the [visual-language spec](../specs/visual-language.md) so future contributors do not re-litigate it.

## Alternatives considered

- Cloning the reference palette (black + pink) — would look like a template and would contradict Mell's own brand colours.
- A clean modern SaaS aesthetic — safe but forgettable, and a poor match for a billiard lounge at night.
- A "sports hall" direction (greens, tournament tables) — the venue sells a social evening, not a sports facility.
