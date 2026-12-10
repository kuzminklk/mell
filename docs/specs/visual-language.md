# Visual language — the poster sheet (v2)

Status: implemented (v2 art-direction pass, 2026-12-10)
Owner: designer
Related: [design visual language](../design/visual-language.md) | [reference analysis](../design/reference-analysis.md) | [typography](../design/typography.md) | [collage system](../design/collage-system.md) | [ADR 0007](../decisions/0007-poster-sheet-redesign-v2.md)

## Problem

v1 ("late-night collage") was a dark, elegant editorial site that borrowed the idea of collage but not the surface grammar of the [KIKS billiard-club reference](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club); the user judged it too far from the reference. v2 must make the site visibly the same design family — a printed poster sheet pinned over the dark venue — while staying Mell's own brand, trilingual, accessible, fast and dependency-free. The art direction has to survive being built with hand-written CSS Modules and used across six pages in three languages.

## Design principles

1. **Sheet grammar over page grammar.** The site is one warm paper sheet on a dark stage. Every band carries type, annotation and a collage element; bands alternate colour and elements cross their boundaries. No airy generic landing-page sections.
2. **Print, not glow.** Flats, hairlines, hard offset shadows, misregistration and grain replace gradients, blurs and glass. The only sanctioned light is the two defined accent glows.
3. **Reference fidelity through grammar, not assets.** The reference's devices are adapted — sheet, blobby lettering, condensed caps, duotone collage, stickers/starbursts/arrows, tables/tickers/small print — but the palette, typeface, copy, photography and lettering are Mell's own. Nothing is cloned.
4. **One paper, two voices, one accent print.** Warm paper is the dominant surface, ink is the second voice, billiard red is the print accent (the reference's pink analogue) and tungsten gold is a micro accent only.
5. **Density with hierarchy.** Bands are packed with type, small print and annotation, but each band still has one anchor, one accent moment and a reading order.
6. **Constraints are non-negotiable.** Trilingual copy, WCAG AA, keyboard operation, reduced motion, no runtime libraries, no third-party requests and local optimized WebP stay in force through the redesign.

## Layers

| Layer   | What it is                                                                                         | Implementation                                                             |
| ------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Stage   | Near-black room with grain; a fixed dim duotone venue photograph behind a scrim                    | `.stage`, `StageBackdrop` (`src/components/ui/StageBackdrop.tsx`)          |
| Sheet   | Warm paper `#efe3cc` sheet with grain, hard shadow and visible dark margins (full-bleed on mobile) | `.sheet`                                                                   |
| Bands   | Full-width print stripes inside the sheet: paper, ink, billiard red, optional bright red           | `.band`, `.band--paper/--ink/--red/--red-loud`, `.band__inner`             |
| Collage | Duotone prints, stickers, stars, tape, labels, tables, giant facts and small print                 | primitives in [docs/design/collage-system.md](../design/collage-system.md) |

## Palette

Raw values live only in `src/styles/tokens.css`; components use semantic tokens and band scopes.

| Token                                 | Value                 | Role                                                                 |
| ------------------------------------- | --------------------- | -------------------------------------------------------------------- |
| `--paper-sheet` (`--raw-paper-warm`)  | `#efe3cc`             | The poster sheet stock — dominant surface                            |
| `--paper-sheet-light` (`--raw-paper`) | `#f7efe2`             | Paper frames, chips and raised paper blocks                          |
| `--raw-ink-950`                       | `#0a090b`             | Ink bands, ink type on paper, blob wordmark                          |
| `--raw-ink-1000`                      | `#050405`             | Stage backdrop and deepest wells                                     |
| `--accent`                            | `#d8232f`             | Billiard-red print band, primary CTA, markers, photo offsets         |
| `--accent-bright`                     | `#ff3b3f`             | Loud red band, hover                                                 |
| `--raw-cream` / `--raw-cream-bright`  | `#f4ebdd` / `#fff8ec` | Cream type on ink/red; blob wordmark on ink                          |
| `--gold` / `--gold-text`              | `#e9a13b` / `#f2b75c` | Tungsten-gold micro accent: stars, tiny labels, focus — never blocks |
| `--paper-accent-text`                 | `#8f0f1a`             | Red text on paper                                                    |
| `--paper-gold-text`                   | `#7a4c0e`             | Gold text on paper                                                   |
| `--line`                              | hairlines             | Rules, table lines, frame borders                                    |

Contrast rules (full measured table in [docs/design/visual-language.md](../design/visual-language.md)):

- Ink on paper **15.64:1** and cream on ink **16.82:1** carry body and display type.
- `.band--red` (billiard red) carries **cream type only** — 4.73:1 — and never ink/gold/red small text.
- `.band--red-loud` (bright red) is the one red field that carries ink type — 5.63:1.
- Gold is **forbidden as text on paper** (1.72:1); it is a micro accent on ink or a star/focus colour.
- The band scopes remap `--accent-text`/`--gold-text`/focus to safe values, so components never colour-flip by hand.

## Typography

| Family         | Token            | Role                                                                         |
| -------------- | ---------------- | ---------------------------------------------------------------------------- |
| Oswald         | `--font-poster`  | Poster display, band headlines, giant facts, tickers, buttons, table headers |
| Golos Text     | `--font-body`    | Body copy, leads, menu text, table cells                                     |
| JetBrains Mono | `--font-mono`    | `: LABEL` annotations, micro labels, numbers, coordinates, small print caps  |
| Caveat         | `--font-hand`    | Handwritten margin notes and photo captions                                  |
| Unbounded      | `--font-display` | Small brand lockup only (`MellWordmark`, `MellMark`); never a v2 headline    |

- Poster type is uppercase Oswald 300–700, line-height `--lh-poster` (0.9), tracking `--tracking-poster`; sizes `--fs-poster-xl … --fs-poster-2xs` (see [typography](../design/typography.md) in the design docs).
- `.poster-title` supports outline (`--outline`) and print misregistration (`--ghost-red/--ghost-ink/--ghost-paper`) variants; outlines stay on short lines at ≥40 px.
- `: LABEL` annotations are rendered by `.label::before` — the colon is never typed into the copy.
- All five families are self-hosted WOFF2 subsets vendored by `scripts/fetch-fonts.py` (SIL OFL); the Oswald Cyrillic and Latin subsets are preloaded in the locale layout alongside Unbounded/Golos.
- `/be` is the longest locale: poster headline line breaks and chip widths are checked there first.

## Print devices and annotation system

- **`BlobWordmark`** — hand-built SVG blobby `MELL` (capsule letters, scribble loops, tiny spaced marks) in `ink`/`cream`/`paper`/`red`/`outline` tones, sizes `hero`/`band`/`accent`; giant cropped footer lockup via `.blob-crop`.
- **Poster headlines** — `.poster-title` + outline/ghost variants, `.fact` for giant typographic facts (phone, address, hours).
- **Annotations** — `.label` colon labels, `.leader` rules, `.annotation` + `Note` (Caveat), `DoodleArrow`/`Scribble`/`Paperclip`/`PrintStar` doodles, all decorative SVG `aria-hidden`.
- **Stickers and tape** — `.sticker` paper chips with a 1px ink border, tones cream/ink/red/gold/outline; `.tape` paper strips.
- **Numbered flows** — `.num-chip` + `.step` chains on dotted rails.
- **Stars and tickers** — `Starburst` variants (`spiked` poster default, `sparkle`, `burst`, `rays`) and `Ticker`/`.ticker` strips with print-star separators.
- **CTA bars** — `.cta-bar` black print bars (`→ … ←`), `CtaBar` renders real links for `tel:`/Instagram/routes.
- **Poster tables** — `.poster-table` with auto-inverting header cells, `.time-cell` and `.cell--closed` for closed days (text, not colour-only).
- **Small print** — `.smallprint`, `.poster-smallprint` columns and `.fact--mono`; they are first-class content, not filler.
- **Prints** — `.paper-frame` (`--red`, `--taped`, `--small`) with hard offset shadows, tape strips and slight rotations around duotone photographs.

The class vocabulary and component APIs are the contract; see [docs/design/collage-system.md](../design/collage-system.md).

## Bands and composition

- Start on paper, alternate paper/ink, place 0–2 red bands per page (one red CTA/events band is typical); the ink footer closes the sheet.
- Bands are hard-edged and full-width; never rounded, never inset with a gradient.
- Elements cross band boundaries via `.pull-up`/`.pull-down` and `--band-pad` fractions.
- Density target per band: a display headline, at least two annotation/label elements, one photographic print or table, and one sticker/star/doodle — no naked paragraphs.
- Overlapping decorations are absolutely positioned and may hide below 620 px; reading content never hides.
- Only one paper sheet; the stage backdrop is never a section background.

## Imagery and the duotone pipeline

- Real venue photography only, locally committed and credited in [docs/design/image-credits.md](../design/image-credits.md); no stock, no AI imagery, no CDN hotlinks.
- `scripts/generate-duotone.py` (Pillow only, deterministic, no network) derives three print reprints from each committed original: `red` (ink→billiard red), `cream` (ink→warm cream) and `halftone` (coarse ink/cream dot screen on red). 20 base photographs × 3 variants = 60 files under `public/images/duotone/<base>-<variant>.webp`; the originals are untouched.
- `Photo duotone="red|cream|halftone"` derives the derivative path from the asset name and leaves the intrinsic dimensions in `src/content/media.ts` unchanged; `print` adds the multiply-on-paper look, composed with `.paper-frame`.
- Duotone/halftone reprints are the default collage treatment; full colour is reserved for food prints in paper frames and the stage-backdrop source.
- No baked-in promo/social text in collage photos (it would break `/be` and `/en`); hero/feature photography must be text-free.
- Every photo has localized alt text from the catalogues; decorative crops are `aria-hidden`/`alt=""`.
- Validate the derivative set with `python3 scripts/generate-duotone.py --check` after any photo re-curation.

## Motion

- Tickers scroll and pause on hover/focus; photographs and chips get a 2 px tactile hover; `Reveal` fades/slides once on scroll.
- Durations come from `--dur-fast`, `--dur`, `--dur-slow`; no parallax, no scroll-jacking, no motion library.
- `prefers-reduced-motion: reduce` disables tickers, floats and reveal transitions while keeping all content visible; content is also visible without JavaScript.

## Do / Don't

| Do                                                     | Don't                                                      |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| One paper sheet with visible stage margins             | Full-bleed paper on desktop or several sheets              |
| Alternate paper/ink bands with 1–2 red moments         | Red as the main background or three red bands in a row     |
| Giant Oswald caps with tight line-height               | Rounded friendly sans headings or Unbounded headlines      |
| Dense labels, small print, stickers and tables         | Airy sections with one centred heading                     |
| Duotone prints in taped paper frames                   | Full-colour stock photos, glossy rounded cards, soft glows |
| Gold as micro accent (stars, 18+, focus)               | Gold body text or gold blocks on paper                     |
| Elements crossing band edges by `--band-pad` fractions | Elements floating at random positions                      |
| Real facts as giant type (phone, address, hours)       | Invented prices/events, lorem, placeholder copy            |
| Check paper/ink/red scopes, `/be` and 390 px           | Design only the RU string at 1440 px                       |

## Acceptance criteria

- [x] The site is built from `.stage`/`.sheet` and `.band--paper/--ink/--red[--loud]` with one paper sheet per page.
- [x] Oswald carries all display type; Unbounded appears only in the small brand lockup.
- [x] `BlobWordmark`, `Doodles`, `Sticker`, `Tape`, `NumberChip`, `CtaBar` and `Ticker` exist and are composed by the sections.
- [x] All five typefaces load locally with no external font requests; Oswald Cyrillic/Latin are preloaded.
- [x] No green or blue UI hues, no multi-hue gradients; raw hex values exist only in `src/styles/tokens.css` and generated assets.
- [x] Duotone derivatives exist for all 20 base photographs and `scripts/generate-duotone.py --check` validates names/aspect/size.
- [x] Decorative graphics (blob SVG is labelled, doodles/stars/tickers/stage/overlays are `aria-hidden`) follow the accessibility contract.
- [x] Measured band contrast is documented in [docs/design/visual-language.md](../design/visual-language.md) and enforced by the band scopes.
- [ ] Browser contrast, reflow and reduced-motion checks across all routes (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- A light theme or user-selectable theme.
- Custom cursor effects, WebGL or canvas rendering.
- Seasonal campaign restyling.
- Any use of reference assets, copy, palette or lettering.

## Verification

Code review against `src/styles/tokens.css`, `src/styles/components.css` and the component APIs; `python3 scripts/generate-duotone.py --check`; `pnpm check`; then the visual/QA matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). The design reference and measured contrast table stay in [docs/design](../design).
