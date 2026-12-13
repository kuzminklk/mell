# Reference analysis — KIKS → Mell (v3 re-read) ("adapted, not cloned")

Status: **implemented** (v2 analysis, re-read for v3; v3 "Paper & Ink" is the current system). Owner: designer.
Source: KIKS — Tilda Website Design for a Billiard Club (Behance project
`253308453`), studied from the full-page screenshots and section crops saved for
the build (`/tmp/behance2/`: cover, two long pages with slices, typography and
merch sections). No reference assets, typefaces, copy or graphics are used in
this repository; the reference is an art-direction study only.

The v1 site ("late-night collage") borrowed the reference's _decollage_ idea but
stayed an elegant dark landing page. The user judged it too far from the
reference. v2 rebuilds the **surface grammar**: the site is now a printed poster
sheet with the reference's density, bands, blobby wordmark and annotation kit.

## Device inventory → Mell mapping

| #   | Reference device                                                                                                            | How Mell implements it                                                                                                                                                                                                                                                    | Where                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | Coloured sheet floating over a dark speckled photo backdrop, visible margins                                                | Warm paper `.sheet` (`#efe3cc` stock) floating over `.stage` with a fixed dark duotone venue photo + scrim; `--sheet-margin` (3vw, collapses on mobile)                                                                                                                   | `.stage`, `.sheet`, `StageBackdrop`                                                   |
| 2   | Bands: paper, black, and coloured print bands inside the sheet, elements crossing boundaries                                | `.band--paper` / `--ink` / `--red` / `--red-loud`; per-band semantic token remaps; `.pull-up`/`.pull-down` overlap utilities                                                                                                                                              | `components.css` v2                                                                   |
| 3   | Blobby custom lettering spanning the full width, thin white scribble loops, small spaced letters on the blobs               | **`BlobWordmark`**: hand-built SVG — four capsule-stroke letters + swelling circles + deterministic rotations, thin `--blob-loop` scribbles, tiny spaced `M E L L` marks; tones ink/cream/paper/red and a cut-out `outline`; giant cropped footer lockup via `.blob-crop` | `brand/BlobWordmark.tsx`                                                              |
| 4   | Huge condensed uppercase display type in two/three lines, right-aligned or full-bleed, with colour offset (misregistration) | **Oswald** poster display, uppercase, line-height 0.9, tracking −0.01em; `.poster-title--xl…--xs`, `.poster-title--outline`, ghost variants `--ghost-red/-ink/-paper`; headline in the hero right column                                                                  | `tokens.css`, `components.css`, `typography.md`                                       |
| 5   | Mono micro-labels introduced by a colon (`: БИЛЬЯРДНЫЕ СТОЛЫ`), leader rules, dotted curves                                 | `.label` (`: LABEL` via `::before`), `.label--asterisk/--plus/--dim/--red`, `.leader`/`--dotted`, dotted step rail, `DoodleArrow` / `Scribble` / `Paperclip`                                                                                                              | `components.css`, `brand/Doodles.tsx`                                                 |
| 6   | Paper sticker chips with a thin black border, rotated, dense annotation                                                     | v2 `.sticker` = paper stock + 1px ink border, mono uppercase; tones cream/ink/red/gold/outline; `<Sticker tone tilt size>`; paper strips as `.tape`                                                                                                                       | `brand/Sticker.tsx`, `brand/Tape.tsx`                                                 |
| 7   | Numbered black circle chips with curved leader lines for step flows                                                         | `.num-chip` + `<NumberChip>`; dotted rail + hand arrows in the dense band recipe                                                                                                                                                                                          | `ui/NumberChip.tsx`                                                                   |
| 8   | Starbursts: big black spiky stars, outlined spiky stars, light-coloured sparkles                                            | `Starburst` variants `spiked` (new default for posters), `sparkle`, `burst`, `rays`, plus `outline` for stroked stars                                                                                                                                                     | `brand/Starburst.tsx`                                                                 |
| 9   | Ticker strips of ★-separated words                                                                                          | `<Ticker>` / `.ticker` — condensed uppercase, print-star separators, marquee loop, pauses on hover, reduced-motion safe; paper/red/ink tones                                                                                                                              | `ui/Ticker.tsx`                                                                       |
| 10  | Black CTA bars with arrows pointing inward (`→ ЗАБРОНИРОВАТЬ ←`)                                                            | `<CtaBar>` / `.cta-bar` — full-width or inline; inverted inverted paper/red variants; lowercase only the label is localized                                                                                                                                               | `ui/CtaBar.tsx`                                                                       |
| 11  | Poster tables: black header cells, hairline rows, highlighted/closed cells                                                  | `.poster-table` with auto-inverting `th`, `.time-cell` + `.time-cell--closed`, `.cell--closed`                                                                                                                                                                            | `components.css`                                                                      |
| 12  | Duotone/halftone photography in thin white/paper frames with tape, overlapping collages (v2) and monochrome ink/halftone prints (v3) | Generated reprints `public/images/print/<name>-ink                                                                                                                                                                                                                      | cream                                                                                 | halftone.webp`; `.paper-frame` (`--red`, `--taped`, `--small`) + `Photo duotone` prop; rotated overlaps in the collage band | `generate-duotone.py`, `ui/Photo.tsx` |
| 13  | Address/phone/hours as giant typographic facts; small-print multi-column footer; QR codes                                   | `.fact`, `.smallprint`/`--2                                                                                                                                                                                                                                               | --4`, four-column footer inside the ink band; giant cropped wordmark closes the sheet | recipes in `collage-system.md`                                                                                              |
| 14  | Giant cropped wordmark at the footer edge                                                                                   | `.blob-crop.blob-crop--bottom` (+ `--half`) clipping a cream `BlobWordmark`                                                                                                                                                                                               | `components.css`                                                                      |

## Borrowed vs replaced

| Borrowed (grammar)                                  | Replaced (Mell's own)                                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Sheet-on-backdrop composition, visible dark margins | Backdrop is Mell's own venue photography, warmed/monochromed, not abstract noise                                                           |
| Blobby custom lettering as the brand mass           | Original `MELL` SVG drawn for four letters (KIKS' five-letter blob is not reused); same construction language, different word and geometry |
| Condensed poster type                               | **Oswald** (Google, OFL, self-hosted), not the reference's proprietary/display face                                                        |
| Pink + cyan + white print palette                   | **Warm paper `#efe3cc` + billiard ink + billiard red + tungsten gold micro-accent**; no cyan/blue, no green in UI                          |
| Black type on pink / pink type on black             | Ink on paper (15.6:1) and cream on billiard red (4.7:1) / ink on bright red (5.6:1) — accessibility-driven inversions                      |
| Sticker chips, tables, tickers, starbursts, arrows  | Re-drawn in Mell's palette with tokenised classes/primitives (documented APIs), star/loop shapes redrawn                                   |
| Dense small-print columns, numbered flows           | Mell's real facts (hours incl. closed Tue–Wed, phone, address, prices-not-published note)                                                  |
| Merch/room taxonomy, cartoon mural imagery          | Mell's real venue photography; no AI imagery, no stock, no cartoon mural                                                                   |

## What was deliberately **not** copied

- KIKS's pink/cyan palette, cartoon mural, merch photography, QR codes, Russian
  copy and typography (all replaced by Mell's own or removed where irrelevant).
- The reference's Behance presentation mockups; only the live-site grammar was used.
- Any custom lettering path from the reference — `BlobWordmark` is drawn from
  scratch for the word `MELL` and checked against the reference's _feel_, not its
  outlines.

## Constraints that shape the adaptation

- Trilingual RU/BE/EN: poster headlines must fit Belarusian (longest strings);
  Oswald condensed helps, and strings are never letter-spaced tighter than the
  token scale. `BlobWordmark` is brand-Latin only.
- WCAG AA: the reference's pure pink fields would fail our palette contrast with
  ink small text; Mell uses billiard red with cream type (4.7:1) or bright red
  with ink type (5.6:1) so both "poster" and "readable" hold.
- No runtime libraries, no external requests: all poster effects are CSS + two
  small SVG kits and a PIL pipeline.
- Real venue facts/photography and SEO/a11y must survive the redesign.

## Risks and review notes

- **Density vs. mobile**: the reference is desktop-first; our mobile hero keeps
  the wordmark + headline + CTA but drops overlaps. Section owners should test
  390px and not stack three overlapping frames there.
- **Blob legibility**: the blob reads "MELL" at hero/footer sizes; at accent
  sizes (<200px) prefer `labels`/`loops` off or use the `MellWordmark` lockup.
- **Outline type**: Oswald outlines are clean (unlike v1 Unbounded); still keep
  outlines to short lines and ≥ 40px.
- **Document state**: ADR 0007 and the v2 rewrite of
  `docs/specs/visual-language.md` now carry the poster-sheet decision and
  acceptance criteria; ADR 0003 is retained as the v1 record and marked
  superseded for its visual layer. This file remains the reference study.

## v3 re-read — what the user meant by "monochromatic, paper collage, retro"

Re-studied the reference (Behance KIKS, pages r1/r2/r7 and slices) after the v2
pass. The devices that actually carry the character, in order of weight:

1. **Two-tone print world, not a colour system.** One paper stock + black ink;
   photography is monochrome and single-colour. A tiny third accent appears once
   or twice as a surprise (pale stars in the reference). Mell v3 maps this to
   aged paper + warm ink + one oxblood accent, and **retires** the v2 red/gold
   system and coloured duotones.
2. **Physical cut-out collage.** Photos have thick paper/white borders, sit
   slightly rotated with hard shadows, are sometimes torn or taped; stamps,
   registration/crop marks and tape are paper objects, not UI chrome.
3. **Retro print texture.** Halftone dots, xerox grain, condensed grotesk
   headlines, typewriter small print, stamps and labels.
4. **Restraint is the design.** The hero holds roughly seven elements: tiny nav,
   three words, a two-line descriptor, the giant blob wordmark, four small
   labels, one black CTA bar. Bands are large and few; empty paper is part of the
   composition. v2 had accumulated tickers, sticker/star/doodle spam, fact rows
   and multiple variants — v3 is a deliberate reduction pass.

Deliberately **not** copied: the reference's pink/cyan palette, its copy, its
lettering paths, its exact layouts and illustration assets. `BlobWordmark` is
still drawn from scratch for MELL; v3 only changes the palette and the amount of
decoration. See [visual-language.md](visual-language.md) and
[adr-0008-input.md](adr-0008-input.md).
