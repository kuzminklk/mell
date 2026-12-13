# ADR-0008 input notes — v3 "Paper & Ink" visual language

Status: **input notes for the docs owner** (ADR 0008 not yet written); v3
implemented (v3 "Paper & Ink" shipped). Owner: designer. Use freely as
the base for `docs/decisions/0008-…`. v3 was released and verified on 2026-12-14; this ADR
supersedes the visual layer of ADR 0007 (and of ADR 0003, already superseded).

## Context

The v2 poster-sheet pass ("warm paper sheet on a dark duotone venue") shipped and
was judged closer but still not the reference's character. User feedback: "This
monochromatic, paper collage, retro vibe… Also good design is not always mean
more parts and elements…" The v2 system had also accumulated decoration
(tickers, sticker/star/doodle spam, 20 stickers/11 CTA bars/4 tickers/12 prints
on the home page; 10 437px at 1440) and a three-colour + red-band palette.

## Decision

Adopt v3 "Paper & Ink": a two-tone monochrome print world with deliberate
reduction.

1. **Palette:** aged paper `#E9E1CF/#F2EBD9/#DED3BC`, warm ink
   `#16130F/#3D372E/#8B8172`, and ONE sparse oxblood accent `#A3261B`
   (`#7E1C14` for text on paper). Retire gold (tokens alias to warm ink), the
   billiard-red bands (classes kept, render as ink), coloured duotones, glows and
   gradients.
2. **Photography:** locally derived monochrome print reprints for all 24 credited
   photos — `public/images/print/<base>-ink.webp` (ink-on-paper duotone, default)
   and `<base>-halftone.webp` (coarse newsprint screen), ≤120 KiB each,
   deterministic `scripts/generate-print.py` with `--check`. `Photo
treatment="ink|halftone"` is the public API; `duotone` stays as compatibility.
3. **Print collage kit:** torn-paper clip-path strips, cut-out print frames
   (thick paper border, hard offset shadow, slight rotation, optional tape),
   halftone/xerox overlays, stamps, crop/registration marks, one hand-cut star
   variant. Existing v2 classes/components remain compatible.
4. **Type and rhythm:** Oswald display only (one outlined hero line max; ghost
   variants retired from use), typewriter JetBrains Mono small print/stamps,
   Caveat rare, Unbounded tiny lockup only; calmer spacing tokens and fewer,
   larger bands. No new fonts or runtime libraries.
5. **Budgets:** hero = exactly 7 element groups, no photo; home = hero + max 6
   bands; per band ≤6 element groups, ≤1 rough star, ≤2 sticker labels, ≤1
   stamp/tape/cropmarks frame; per page ≤1 oxblood element; no tickers (optional
   one thin strip site-wide), no ghost variants, no gold. Reduction targets vs
   the v2 build: home height 10 437px → 6 000–7 000, bands 7 → ≤6, tickers 4 →
   0–1, stickers 20 → ≤6, CTA bars 11 → ≤4, mono prints 12 → ≤6.

## Consequences

Positive: a genuinely two-tone, paper-physical identity that matches the
reference's character; far fewer decorative parts to maintain; simpler palette
and photography pipeline; AA contrast measured and documented (ink/paper 14.23:1,
ink-soft 9.04, ink-mid 5.80, paper/ink 14.23, oxblood/paper 5.66, paper/oxblood
6.20; `--muted` 2.94 on paper restricted to decorative/large text); v2 classes
keep rendering so the visual layer can ship as a token/utility change before the
sections are rebuilt.

Negative/risks: strict reduction needs discipline to avoid drifting back to
decoration; monochrome photography is a bigger art-direction dependency than a
colour treatment; retiring gold/red removes some v2 signal accents (primary CTA
becomes ink; oxblood is scarce); more generated assets (48 print files, ~2.8 MiB)
though each is budgeted; OG/icons must be regenerated and image credits kept.

## Alternatives considered

- **Keep v2 palette, only reduce decoration:** rejected — user explicitly named
  the monochrome paper/retro character.
- **True single-colour print (no accent):** too austere for CTAs; one oxblood
  accent preserves hierarchy without a colour system.
- **Keep red bands as the accent:** rejected — large colour fields contradict the
  two-tone reference; oxblood surfaces are limited to one small moment/page.
- **Full-colour collage photos:** rejected — breaks the print world; food prints
  only, rarely.
- **New display font (e.g. another condensed grotesk):** rejected — Oswald is
  established, self-hosted and preloaded; no new fonts.

## Implementation map

- Tokens/scopes/utilities: `src/styles/tokens.css` (v3 block),
  `src/styles/components.css` (v3 print-collage block), `src/styles/base.css`
  (unchanged behaviour; skip link focus).
- Components: `src/components/ui/Photo.tsx` (`treatment`), `Starburst.tsx`
  (`rough`), new `Stamp.tsx` (brand), `CropMarks.tsx` (ui).
- Assets: `scripts/generate-print.py` + `public/images/print/` (48 files);
  `scripts/generate-brand-assets.py` regenerated v3 favicon/icons/OG
  (`public/og/{ru,be,en}.png`, 1200×630, 546–560 KiB).
- Prototype (local, git-ignored): `.cache/design-v3/` (`prototype.html`,
  `hero-1440.png`, `hero-390.png`, `archetypes-1440.png`, `full-1440.png`,
  `full-390.png`, `footer-1440.png`, `bands.md`).
- Docs: `docs/design/visual-language.md`, `typography.md`,
  `collage-system.md`, `reference-analysis.md`, `README.md` (v3 sections).

## Open questions for the ADR/QA

- Final reduction numbers must be re-measured after the frontends rebuild
  (dom counts, home height, prints/stickers/tickers/CTA bars) and recorded by QA;
  the targets above come from the v2 build (10 437px, 7/4/20/11/12) and the brief.
- Whether the single oxblood moment belongs on the primary booking CTA or the
  closing band/stamp — prototype uses a black CTA bar + one oxblood stamp; keep
  the hero CTA black.
- Full-colour food allowance: brief says "rare"; recommend at most one colour
  print per page and only inside a cut-out.
- Retire the v2 `duotone` prop and `public/images/duotone/` only after the v3
  rebuild + QA pass (they are still referenced by the live v2 build).
