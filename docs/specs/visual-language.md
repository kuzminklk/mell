# Visual language — "Paper & Ink" (v3)

Status: implemented (v3 art-direction pass, 2026-12-14; v2 remains the live release until v3 is verified)
Owner: designer
Related: [design visual language](../design/visual-language.md) | [reference analysis](../design/reference-analysis.md) | [typography](../design/typography.md) | [collage system](../design/collage-system.md) | [ADR 0008](../decisions/0008-monochrome-paper-ink-v3.md)

## Problem

v1 ("late-night collage") was judged too far from the [KIKS billiard-club reference](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club); v2's printed poster sheet was close, but still too colourful and too decorated — a page that kept adding tickers, stickers, stars, doodles and red bands instead of carrying the reference's actual character. User feedback: "This monochromatic, paper collage, retro vibe… Also good design is not always more parts and elements…" v3 has to deliver a two-tone paper-collage print world **by reduction**, while keeping the trilingual copy, real facts and photography, WCAG AA, keyboard/reduced-motion behaviour and the no-runtime-dependency constraint.

## Design principles

1. **Two-tone print world.** One aged-paper stock plus ink. Photography is monochrome (ink-on-paper duotone or coarse halftone). A single oxblood accent appears once or twice per page at most — the reference's "surprise" third colour.
2. **Physical paper collage.** Print photos look cut out and pasted: thick paper borders, hard offset shadows, slight rotations, torn edges, masking tape, stamps and registration marks are paper objects, not UI chrome.
3. **Retro print.** Halftone dots, xerox grain, condensed grotesk display, typewriter small print, stamps and labels. Everything is flat ink — no gradients, glows, blur or glass.
4. **Restraint is the design.** Few elements, big scale, generous empty paper, few and large bands, editorial asymmetry. Empty space is part of the composition.
5. **Reference fidelity through grammar, not assets.** Adapt the reference's devices; its palette, copy, lettering paths and assets are never used.
6. **Constraints are non-negotiable.** Trilingual copy, real facts, WCAG AA, keyboard operation, reduced motion, no runtime libraries, no third-party requests and local optimized assets survive the reduction.

## Surfaces and bands

| Surface | Class                                 | Type colour               | Use                                                       |
| ------- | ------------------------------------- | ------------------------- | --------------------------------------------------------- |
| Stage   | `.stage` + `StageBackdrop`            | —                         | Ink backdrop with a fixed monochrome halftone venue print |
| Sheet   | `.sheet`                              | ink on aged paper         | The single paper sheet; visible stage margins             |
| Paper   | `.band--paper` / `.surface-paper`     | ink on paper              | Default band family                                       |
| Ink     | `.band--ink` / `.surface-deep`        | paper on ink              | Second voice, closures and practical bands                |
| Oxblood | `.band--oxblood` / `.surface-oxblood` | paper on oxblood (6.20:1) | Optional single accent surface — max once per page        |

- One sheet per page; alternate only paper and ink. The deprecated `.band--red`/`.band--red-loud` classes still exist for compatibility but render as ink and must not be used in new work.
- Bands are hard-edged and full-width; spacing comes from `--section-y`, `--band-pad`, `--band-gutter` and `--space-print-*`, which are deliberately larger than v2.
- Surface scopes remap semantic tokens, so components invert automatically; never re-colour a component inside a band by hand.

## Palette

Raw values live only in `src/styles/tokens.css` (v3 block); components consume semantic tokens.

| Token                                    | Value     | Role                                                                   |
| ---------------------------------------- | --------- | ---------------------------------------------------------------------- |
| `--raw-paper-warm` (`--paper-sheet`)     | `#e9e1cf` | The sheet stock and paper bands                                        |
| `--raw-paper`                            | `#f2ebd9` | Cut-out print borders, highlights, chips                               |
| `--raw-paper-deep`                       | `#ded3bc` | Paper shadows, tape, secondary paper                                   |
| `--raw-ink-950`                          | `#16130f` | Type, CTA bars, blob wordmark                                          |
| `--raw-ink-1000`                         | `#0b0907` | Stage backdrop and deepest ink                                         |
| `--raw-ink-700`                          | `#3d372e` | Secondary type in paper scopes                                         |
| `--raw-paper-ink-muted`                  | `#5c5347` | Muted labels on paper (AA safe)                                        |
| `--muted` (`--raw-ink-600`)              | `#8b8172` | Decorative rules / large meta only — 2.94:1 on paper, never small text |
| `--raw-red` (`--accent`)                 | `#a3261b` | The one oxblood accent: primary CTA or one stamp                       |
| `--raw-red-deep` (`--paper-accent-text`) | `#7e1c14` | Oxblood small text on paper                                            |
| `--raw-red-bright`                       | `#b93426` | Large shapes and borders only                                          |

Retired: gold (tokens resolve to warm ink), billiard-red bands (render as ink), coloured duotones, glow/gradient tokens (resolve to nothing). No green or blue UI hues; venue photography may contain green cloth.

Contrast rules (measured, full table in [docs/design/visual-language.md](../design/visual-language.md)):

- Ink on paper **14.23:1**, paper on ink **14.23:1**, ink-soft **9.04:1**, ink-mid **5.80:1** — body and small text.
- Oxblood on paper **5.66:1**, paper on oxblood **6.20:1**, oxblood-deep on paper **7.82:1** — the accent, AA-safe.
- `--muted` #8b8172 on paper is **2.94:1** — decorative or large text only, never small copy.

## Typography

| Family         | Token            | Role                                                                   |
| -------------- | ---------------- | ---------------------------------------------------------------------- |
| Oswald         | `--font-poster`  | All display type: headlines, subheads, CTA bars, giant facts           |
| Golos Text     | `--font-body`    | Body copy, leads, menu rows, table cells                               |
| JetBrains Mono | `--font-mono`    | Typewriter small print/stamps (`--fs-typewriter`, `--fs-stamp`)        |
| Caveat         | `--font-hand`    | Rare handwriting: print captions and at most one margin note per page  |
| Unbounded      | `--font-display` | Tiny brand lockup only (`MellWordmark`, `MellMark`) — never a headline |

- Oswald 300–700 uppercase, line-height 0.9–1, tight tracking. No new font families in v3.
- **At most one outlined line per page** (`poster-title--outline`, in the page hero). The v2 ghost/misregistration variants are retired from use.
- `.typewriter` is the typewriter voice for small print, hours, addresses, credits and stamps; `.label` stays for `: LABEL` eyebrow labels.
- All five families are self-hosted WOFF2 subsets (SIL OFL) vendored by `scripts/fetch-fonts.py`; Oswald, Unbounded and Golos Text are preloaded in the locale layout. `/be` is the longest locale and is checked first for headline breaks.

## Print collage devices

- **Cut-out prints** — `.cutout` (`.cutout--taped`, `.cutout--torn`, `--flat`, `--sm`, `--lg`, `.cutout__caption`): thick paper border, hard offset shadow, slight rotation, optional tape and torn silhouette.
- **Torn paper** — `.torn`/`.torn-all--a|b|c` deterministic clip-path strips and silhouettes.
- **Stamps** — `Stamp`/`.stamp` (`--red` oxblood, `--solid`, `--round`, `--lg`, `--flat`): typewriter caps in an outlined or solid box, slightly rotated; real text, not an image.
- **Registration marks** — `CropMarks`/`.cropmarks` (`--tight`, `--on-ink`): four hairline corner marks around a print block.
- **Textures** — `.xerox` and `.halftone-soft` flat overlays (never over small text); paper grain comes from the sheet.
- **One hand-cut star** — `Starburst variant="rough"`, at most one per band. v2 `spiked`/`sparkle`/`rays` variants are legacy.
- **Wordmark** — the hand-built SVG `BlobWordmark` (ink on paper, paper/cream on ink; `red` now means oxblood) for the type-only hero and the cropped footer colophon. It keeps its accessible label (`label="MELL"`), or is `decorative` when real text MELL is adjacent.
- Component APIs and the full class vocabulary are the contract in [docs/design/collage-system.md](../design/collage-system.md).

## Photography and the print pipeline

- Real venue photography only, locally committed and credited in [docs/design/image-credits.md](../design/image-credits.md); no stock, no AI imagery, no CDN hotlinks, no promo text baked into collage images.
- `scripts/generate-print.py` (Pillow only, deterministic, no network) derives two monochrome reprints for each of the 24 committed originals: `<base>-ink.webp` (ink-on-paper duotone, the default) and `<base>-halftone.webp` (coarse newsprint screen). 24 × 2 = 48 files under `public/images/print/`, each ≤120 KiB.
- `Photo treatment="ink|halftone"` derives the path from the asset name; intrinsic dimensions in `src/content/media.ts` are unchanged. The v2 `duotone` prop and `public/images/duotone/` are deprecated compatibility fallbacks.
- Photos are mounted in `.cutout` frames on paper bands (occasionally ink bands); full colour is a rare exception for food prints only.
- Every photo has localized alt text from the catalogues; decorative crops are `aria-hidden`/`alt=""`.
- Validate the set with `python3 scripts/generate-print.py --check` after any photo re-curation; originals remain the credited sources and derivatives inherit their credits.

## Element budgets (hard)

Measured acceptance of "less is more" — a page that exceeds a budget is not finished:

- **Hero** = shell nav, three eyebrow words, a two-line descriptor (max one outlined line), the giant blob wordmark, four label+leader pairs, one black CTA bar (plus 0–1 small-print line). **No photo, star or annotation in the hero.**
- **Home** = hero + at most 6 bands (shipped: hero + Manifesto + Experiences + MenuTeaser + GalleryStrip + VisitBlock = hero + 5).
- **Per band** = ≤6 element groups; max 1 rough star; ≤2 sticker-like labels; ≤1 stamp; ≤1 tape; ≤1 crop-marks frame. Nothing else.
- **Per page** = ≤1 oxblood element; ≤6 monochrome prints on the home page; no tickers (optionally one thin strip site-wide, not currently used); no ghost variants; no gold; no red bands; no booking-steps band on the home page.
- Reduction targets vs the v2 build (10 437 px at 1440): home height ~6 000–7 000 px, bands 7 → ≤6, tickers 4 → 0, stickers 20 → ≤6, CTA bars 11 → ≤4, mono prints 12 → ≤6. The final measured numbers are recorded by QA in the [launch QA report](../qa/2026-12-10-launch.md); the structural budgets above are visible in the shipped page compositions.
- Empty paper is part of the composition. Overlapping/torn/rotated decoration may hide below 620 px; reading content never hides.

## Motion

- Restrained and physical: `Reveal` fades/slides once on scroll, prints/chips get a small tactile hover; nothing else (no tickers used, no parallax, no scroll-jacking).
- Durations/easings come from the motion tokens; `prefers-reduced-motion: reduce` disables all non-essential motion while keeping content visible; content is also visible without JavaScript.

## Do / Don't

| Do                                                        | Don't                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------- |
| Two surfaces only: aged paper and warm ink                | Introduce a third colour system or revive gold/red bands   |
| One oxblood accent per page (CTA or one stamp)            | Oxblood stickers, oxblood body text, multiple accents      |
| Few, large bands with generous empty paper                | Fill every corner with stickers, stars or doodles          |
| Cut-out monochrome prints with tape and hard shadows      | Full-colour stock photos, soft glows, glass cards          |
| Oswald display, typewriter mono, rare Caveat              | Unbounded headlines, ghost variants, more than one outline |
| One rough star per band, stamps/crop marks used sparingly | Sticker spam, multiple tickers, decoration with no purpose |
| Real facts as type (phone, address, hours)                | Invented prices/events, lorem, decorative filler copy      |
| Check paper/ink scopes, `/be` and 390 px                  | Design only the RU desktop string                          |

## Acceptance criteria

- [x] The site uses only `.stage`/`.sheet` and `.band--paper`/`.band--ink` surfaces; deprecated red bands render as ink and are unused in sections.
- [x] Palette is monochrome paper/ink with a single oxblood accent; gold/red-band/glow/gradient tokens resolve to ink/nothing.
- [x] All 24 originals have `ink` and `halftone` print reprints; `scripts/generate-print.py --check` passes (48 files, ≤120 KiB each).
- [x] `Photo treatment`, `Stamp`, `CropMarks`, `.cutout`, `.torn`, `.stamp`, `.cropmarks`, `.typewriter` and the rough `Starburst` exist and are composed by the sections.
- [x] Home is hero + 5 bands with a type-only hero (no hero photo, no ticker, no booking-steps band); every inner page is a hero + one content band + one closing CTA band.
- [x] One outlined line per page max, in the page hero; ghost variants are unused.
- [x] One oxblood element per page (CTA or stamp), measured by inspection of each page composition.
- [ ] Measured reduction vs v2 (home height, DOM/decorative element counts) recorded by QA in the launch report.
- [ ] Browser contrast, reflow and reduced-motion checks across all routes (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- A light/dark theme switch or a second colour system.
- Tickers, ghost/misregistration titles, large red bands, gold accents (retired from v3 use).
- Custom cursor effects, WebGL or canvas rendering.
- Any use of reference assets, copy, palette or lettering.

## Verification

Code review against `src/styles/tokens.css`, `src/styles/components.css` and the section compositions; `python3 scripts/generate-print.py --check`; `pnpm check`; then the visual/QA matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). The design reference, measured contrast and the reduction targets are in [docs/design](../design).
