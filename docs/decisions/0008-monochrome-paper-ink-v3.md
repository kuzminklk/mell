# 0008 — Monochrome "Paper & Ink" reduction (v3)

Status: accepted — v3 released and verified on 2026-12-14 (deployment `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX`, application commit `f9db35b`)
Date: 2026-12-14
Supersedes: the visual layer of [0007](0007-poster-sheet-redesign-v2.md) (and of [0003](0003-late-night-collage-visual-language.md), already superseded)

## Context

The v2 poster sheet shipped on 2026-12-10 and was judged closer, but still not the reference's _character_. User feedback: "This monochromatic, paper collage, retro vibe… Also good design is not always more parts and elements…" v2 had also accumulated decoration faster than the brief: the home page carried roughly 20 stickers, 11 CTA bars, 4 tickers and 12 mono prints in a 10 437 px page at 1440, on top of a three-colour-plus-red-band palette.

Re-reading the KIKS reference showed what actually carries the character: a **two-tone print world** (one paper stock + black ink, with maybe one tiny surprise accent), **physical cut-out collage** (thick paper borders, hard shadows, slight rotations, torn/taped edges, stamps, crop marks), **retro print texture** (halftone, xerox grain, condensed grotesk, typewriter small print) and, above all, **restraint** — a hero of about seven elements, few large bands, generous empty paper.

Constraints unchanged from v2: trilingual RU/BE/EN catalogues, real facts and venue photography, WCAG AA and keyboard/reduced-motion behaviour, static Next.js rendering, no runtime libraries, local optimized assets only.

## Decision

Adopt v3 "Paper & Ink": a two-tone monochrome print world with deliberate reduction.

1. **Palette.** Aged paper `#e9e1cf` / `#f2ebd9` / `#ded3bc`, warm ink `#16130f` / `#3d372e` / `#5c5347`, and **one sparse oxblood accent** `#a3261b` (`#7e1c14` for text on paper) used on at most one small element per page (primary CTA or one stamp). Gold is retired (tokens resolve to warm ink), the billiard-red bands are retired (`.band--red`/`--red-loud` keep their names but render as ink), coloured photo duotones are replaced by monochrome prints, and glows/gradients are flattened. The optional `.band--oxblood` surface exists but appears at most once per page.
2. **Photography.** Locally derived monochrome print reprints for all 24 credited photos: `public/images/print/<base>-ink.webp` (ink-on-paper duotone, the default) and `<base>-halftone.webp` (coarse newsprint screen), 48 files ≤120 KiB each, produced deterministically by `scripts/generate-print.py` (Pillow only, no network) with a `--check` manifest validator. The public API is `Photo treatment="ink|halftone"`; the v2 `duotone` prop stays as a deprecated compatibility fallback. Originals are untouched and remain the credited sources.
3. **Print collage kit.** Torn-paper clip-path strips (`.torn`, `.torn-all--a|b|c`), cut-out print frames (`.cutout`: thick paper border, hard offset shadow, slight rotation, optional `.cutout--taped` tape and torn silhouette), one hand-cut rough star (`Starburst variant="rough"`), stamps (`Stamp` / `.stamp`), registration/crop marks (`CropMarks` / `.cropmarks`), typewriter small print (`.typewriter`), xerox/halftone overlays. All v2/v1 class names remain compatible but the palette remap makes them monochrome.
4. **Type and rhythm.** Oswald condensed display only (one outlined line maximum, in the page hero — the v2 ghost/misregistration variants are retired from use), Golos Text body, JetBrains Mono typewriter small print and stamps, Caveat rare handwriting, Unbounded only the tiny brand lockup. No new font families. Calmer spacing tokens (`--section-y`, `--band-pad`, `--band-gutter`, `--space-print-*`) open the layout; bands are fewer and larger.
5. **Element budgets (hard).** Hero = exactly the shell nav, three eyebrow words, a two-line descriptor (max one outlined line), the giant blob wordmark, four label+leader pairs and one black CTA bar (plus 0–1 small-print line) — **no hero photo**. Home = hero + max 6 bands (shipped: hero + 5). Per band: ≤6 element groups, max 1 rough star, ≤2 sticker-like labels, ≤1 stamp, ≤1 tape, ≤1 crop-marks frame. Per page: ≤1 oxblood element. No tickers (optionally one thin site-wide strip), no ghost variants, no gold, no booking-steps band on the home page. Home height target ~6 000–7 000 px at 1440 (from 10 437 px) and roughly 40–60% fewer decorative elements; the final measured numbers belong to QA.
6. **Shell and pages simplified.** The header is a quiet print masthead (brand, small-caps nav, locale switch, one CTA); the footer is a compact colophon (four small-print columns, cropped wordmark, credits). Every page is a hero + one or two calm content bands + one closing CTA band. The v3 content pass added **no new catalogue keys**: the existing copy is reused more selectively.

## Consequences

- The site becomes genuinely two-tone and paper-physical, much closer to the reference's character, and the information hierarchy gets stronger by subtraction: fewer elements carry more weight.
- The design system is simpler to maintain: one accent, two photography treatments, a small ornament kit, explicit budgets that can be reviewed against the code. v2 class names keep rendering, so the visual change landed as a token/utility remap plus section rewrites.
- Monochrome photography becomes a bigger art-direction dependency than a colour treatment — the reprints must stay readable and legible in every collage.
- Retiring gold and large red fields removes some v2 signal accents; the primary CTA becomes ink and oxblood is scarce by design. That scarcity is the point, and requires discipline not to drift back to decoration.
- Measured WCAG contrast for the new pairs is documented (ink/paper 14.23:1, ink-soft 9.04:1, ink-mid 5.80:1, paper/ink 14.23:1, oxblood/paper 5.66:1, paper/oxblood 6.20:1), with `--muted` #8b8172 on paper restricted to decorative/large use (2.94:1). Accessibility, keyboard and reduced-motion behaviour are retained.
- The mono print pipeline adds 48 generated files (about 2.8 MiB) and a regeneration step; each file is budgeted at ≤120 KiB. OG cards and icons were regenerated in the monochrome language.
- v3 was released and verified on production on 2026-12-14 (deployment `dpl_DKCsV1Cbut7BryaFWp69K4cXtqZX`, application commit `f9db35b`; 18/18 locale × route URLs `200`); the runbook records the v3 release and keeps the v2/v1 deployments for rollback.

## Alternatives considered

- **Keep the v2 palette and only reduce decoration.** Rejected — the user explicitly named the monochromatic paper/retro character; reduction alone would not deliver it.
- **True single-colour print with no accent.** Too austere for CTAs and hover/focus signals; one sparse oxblood accent keeps hierarchy without reintroducing a colour system.
- **Keep the red bands as the accent.** Rejected — large colour fields contradict the two-tone reference; the oxblood surface is limited to one small moment per page.
- **Full-colour collage photography.** Rejected — it breaks the print world; full colour stays as a rare exception for food prints only.
- **Add more collage/decor elements.** Explicitly rejected by the user's "good design is not always more parts and elements"; v3 is a reduction pass, not an accumulation.
- **A new display font.** Rejected — Oswald is established, self-hosted, preloaded and has Cyrillic coverage; no new fonts or runtime libraries.

## Implementation map

- Tokens and scopes: `src/styles/tokens.css` (v3 block remaps the v2 palette, adds paper/ink/oxblood scopes, print rhythm, typewriter/stamp sizing; glows resolve to nothing).
- Utilities: `src/styles/components.css` (v3 print-collage block: torn/cut-out, stamps, crop marks, xerox/halftone, typewriter).
- Components: `Photo` (`treatment`), `Starburst` (`variant="rough"`), new `Stamp` (brand) and `CropMarks` (ui), simplified `Header`/`Footer`; existing `BlobWordmark`, `CtaBar`, `SectionHeading`, `Reveal` etc. unchanged.
- Assets: `scripts/generate-print.py` + `public/images/print/` (24 originals × 2 variants = 48 files); `scripts/generate-brand-assets.py` produces the v3 monochrome favicon/icons/OG cards.
- Docs: [docs/design/visual-language.md](../design/visual-language.md), [typography.md](../design/typography.md), [collage-system.md](../design/collage-system.md), [reference-analysis.md](../design/reference-analysis.md), [adr-0008-input.md](../design/adr-0008-input.md) (designer's input notes).
- Final reduction numbers (DOM element counts, home height, sticker/ticker/CTA/print counts) are measured and recorded by QA in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
