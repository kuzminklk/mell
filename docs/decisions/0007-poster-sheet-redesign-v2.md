# 0007 — Poster-sheet redesign (v2)

Status: superseded by [0008](0008-monochrome-paper-ink-v3.md) for the visual layer (kept as the v2 poster-sheet record)
Date: 2026-12-10
Supersedes: the visual layer of [0003](0003-late-night-collage-visual-language.md)

## Context

v1 ("late-night collage") was designed from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) but shipped as an elegant dark editorial landing page: ink surfaces, cream type, red/gold accents and a sparse collage. After the launch the user judged it **too far from the reference**: the reference's defining grammar — a poster sheet pinned over the dark room, blobby custom lettering, condensed poster headlines, duotone print collage, dense sticker/starburst/arrow annotation, tables and small print — was barely visible.

The redesign had to keep everything the project already depends on: trilingual RU/BE/EN copy, the facts and photography pipeline, WCAG AA and keyboard/reduced-motion behaviour, static Next.js rendering with no runtime libraries, and local optimized WebP only. The designer studied the reference's long pages and section crops and recorded the device inventory in [docs/design/reference-analysis.md](../design/reference-analysis.md).

## Decision

Rebuild the site **surface** as a printed poster sheet, keeping the information architecture, routes, content and stack:

- **Sheet-on-backdrop composition.** A warm paper sheet (`.sheet`, `#efe3cc`) with grain, hard shadow and visible dark margins floats over a fixed, dim duotone venue backdrop (`.stage`, `StageBackdrop`). Inside the sheet, sections are hard-edged print bands: `.band--paper`, `.band--ink`, `.band--red` and an optional `.band--red-loud`.
- **Blobby wordmark.** A from-scratch SVG `BlobWordmark` (four capsule-stroke bean letters, scribble loops, tiny spaced `M E L L`) for the hero and the giant cropped footer lockup; `MellWordmark`/`MellMark` remain the small Unbounded brand lockup and icons.
- **Condensed poster typography.** Oswald (OFL, self-hosted) 300–700 carries every headline and giant fact, uppercase with tight tracking, outline and ghost/misregistration variants; Golos Text body, JetBrains Mono `: LABEL` annotations and small print, Caveat handwriting; Unbounded is demoted to the brand lockup only.
- **Print annotation system.** `.label` colon annotations, leader rules, paper stickers and tape, numbered circle chips, doodle arrows/scribbles/clips, spiked starbursts, `★` tickers, black `→ … ←` CTA bars, `.poster-table` hours/rules tables, giant `.fact` typography and `.smallprint` columns.
- **Duotone print photography.** `scripts/generate-duotone.py` (Pillow only, deterministic, no network) derives `red`, `cream` and `halftone` reprints for 20 base photographs → 60 committed WebP files under `public/images/duotone/`, used through `Photo duotone=…` in paper frames. Originals are untouched and remain the credited sources.
- **Palette roles.** Warm paper is the dominant surface; ink is the second voice; billiard red is the reference's pink analogue (print band, primary CTA, markers) and tungsten gold is demoted to a micro accent (stars, tiny labels, focus). No green/blue UI hues; no reference palette, typeface, copy or artwork is used. The reference is **adapted, not cloned**.
- **Contract unchanged.** No new runtime dependencies; the same static routes, catalogues, SEO and a11y rules apply. The new primitives (`BlobWordmark`, `Doodles`, `Sticker`, `Tape`, `Note`, `Starburst`, `SectionHeading`, `NumberChip`, `CtaBar`, `Ticker`, `StageBackdrop`, `Photo`) and class vocabulary are documented in [docs/design/collage-system.md](../design/collage-system.md); the measured contrast table and composition rules live in [docs/design/visual-language.md](../design/visual-language.md).

The v2 release was deployed and verified live on 2026-12-10 (deployment `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3`, application commit `cac7e083`): 18/18 locale × route URLs return 200 with correct `lang` and localized titles, poster markers render, the localized 404 and OG/duotone assets resolve.

## Consequences

- The site now reads as the same design family as the reference — sheet, blobs, condensed caps, duotone collage, dense annotation — while staying visibly Mell's own venue and brand. The visual identity is much stronger than v1.
- The poster grammar is explicit and enforceable: band scopes remap tokens, components are documented contracts, and art direction decisions are testable against `docs/design`.
- Markup and CSS are denser and more art-directed: each section composes several primitives, and every new section must be checked against paper/ink/red band scopes and the `/be` (longest) strings.
- Visual QA gets heavier: band contrast pairs, 390 px reflow with overlapping decorations, focus rings per surface and misregistration legibility all need review; the v1 "sparse" safety margin is gone.
- The duotone pipeline adds 60 committed WebP files and a deterministic regeneration step (`python3 scripts/generate-duotone.py [--check]`); it is cheap to cache and runs after any photo re-curation.
- Oswald adds one more self-hosted family (Cyrillic + Latin preloaded); page weight and preload list grew slightly but stay local and cacheable.
- ADR 0003 no longer describes the shipped visual system; it is kept for the initial rationale and its "adapted, not cloned" principle, which v2 reaffirms. Docs, specs and the decision index record the supersession.
- The accessibility and performance constraints survive by design: red bands carry cream text only (4.73:1) or ink text on the loud red (5.63:1), gold is never body text on paper, decorative SVG/tickers stay hidden from assistive tech, and no runtime library or third-party request was added.

## Alternatives considered

- **Keep v1's dark elegant collage** — rejected by the user as too far from the reference; it was technically sound but did not deliver the requested art direction.
- **Clone the reference 1:1** (pink/cyan palette, custom blobby type, mural imagery, copy) — rejected: it would not be Mell's brand, would fail our contrast/WCAG rules on pink fields, would raise typeface/asset licensing questions and would misrepresent the actual venue.
- **Minimal v1 tweak** (more stickers, denser top section) — cheaper, but it would not produce the sheet-on-backdrop, bundled wordmark and duotone-print grammar the user asked for; the redesign had to change the surface system, not the decoration level.
- **A different display face / custom lettering for headlines** — Oswald is OFL, has Cyrillic (RU/BE) coverage and is self-hostable; custom display lettering would need drawing a full alphabet and would break the no-new-fonts rule.
