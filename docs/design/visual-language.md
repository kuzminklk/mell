# Visual language — the poster sheet

Status: **implemented** (v2 art-direction pass, 2026-12-10). Owner: designer.
Related: [reference-analysis.md](reference-analysis.md) · [typography.md](typography.md) · [collage-system.md](collage-system.md) · [spec](../specs/visual-language.md)

## The idea

The site is a **printed poster sheet pinned over the dark billiard room**. Warm
paper stock with a grain and a hard shadow fills the page; the room itself is only
visible as a fixed, dim duotone photograph in the sheet's margins. Inside the
sheet, sections are hard-edged **print bands** — paper, ink, billiard red — packed
with condensed display type, mono annotations, duotone photo prints in paper
frames, poster tables, stickers, stars and tickers.

Two family rules drive every decision:

1. **Sheet grammar over page grammar.** No airy landing-page sections. Every band
   carries type, annotation and at least one collage element; bands alternate
   colour and elements cross their boundaries.
2. **Print, not glow.** Flats, hairlines, offset shadows, misregistration and
   grain replace gradients, blurs and glass effects. The only "light" is the two
   defined accent glows, and even those are used sparingly.

This is the v2 reading of the KIKS reference (see
[reference-analysis.md](reference-analysis.md)): same design family — sheet,
blobs, condensed caps, dense annotation, duotone collage — in Mell's own palette,
facts and languages.

## Layers

| Layer   | What it is                                                                                                          | Implementation                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Stage   | Near-black room; heavy grain; fixed dark duotone venue photo dimmed by a scrim                                      | `.stage`, `StageBackdrop` (`ui/StageBackdrop.tsx`)               |
| Sheet   | Warm paper `#efe3cc` sheet with a 1px grain, hard shadow and visible margins (3vw on desktop, full-bleed on mobile) | `.sheet`                                                         |
| Bands   | Full-width print stripes inside the sheet: paper / ink / billiard red / bright red                                  | `.band`, `.band--paper                                           | --ink | --red | --red-loud`, `.band__inner` |
| Collage | Photographic prints, stickers, stars, tape, labels, tables and type placed across the bands                         | components + utilities in [collage-system.md](collage-system.md) |

## Palette

Raw values live only in `src/styles/tokens.css`. The v2 palette adds warm paper
stocks to the v1 ink/red/gold set:

| Token                                     | Value                             | Role                                                                          |
| ----------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------- |
| `--paper-sheet` (`--raw-paper-warm`)      | `#efe3cc`                         | The poster sheet stock — dominant surface                                     |
| `--paper-sheet-light` (`--raw-paper`)     | `#f7efe2`                         | Paper frames, chips, raised paper blocks                                      |
| `--paper-sheet-deep` (`--raw-paper-deep`) | `#e3d2b4`                         | Paper shading, table rules                                                    |
| `--raw-ink-950`                           | `#0a090b`                         | Ink band, ink type on paper, blob wordmark                                    |
| `--raw-ink-1000`                          | `#050405`                         | Stage backdrop / deepest wells                                                |
| `--accent`                                | `#d8232f`                         | Billiard-red print band, primary CTA, markers, photo offset shadows           |
| `--accent-bright`                         | `#ff3b3f`                         | Loud red band (`--red-loud`), hover                                           |
| `--raw-cream` / `--raw-cream-bright`      | `#f4ebdd` / `#fff8ec`             | Cream type on ink/red, blob wordmark on ink                                   |
| `--gold` / `--gold-text` / `--gold-deep`  | `#e9a13b` / `#f2b75c` / `#7a4c0e` | Tungsten-gold **micro accent only**: starbursts, tiny labels, focus, 18+ chip |
| `--paper-accent-text`                     | `#8f0f1a`                         | Red text on paper                                                             |
| `--paper-gold-text`                       | `#7a4c0e`                         | Gold text on paper                                                            |

Rules: paper is the dominant surface; ink bands are the second voice; billiard
red is a print accent (1–2 bands, plus CTA/markers); gold never becomes a large
field or body text. No green or blue UI hues, no multi-hue gradients. (The venue
photography may of course contain green cloth — see Imagery.)

## Contrast (measured, WCAG 2.x)

AA needs 4.5:1 for normal text, 3:1 for large text (≥24px regular / ≥18.66px
bold) and UI boundaries. Values measured on the token hex values.

| Foreground               | Background             | Ratio       | Use                                 |
| ------------------------ | ---------------------- | ----------- | ----------------------------------- |
| ink `#0a090b`            | paper `#efe3cc`        | **15.64:1** | Body, display, tables on the sheet  |
| paper-ink-soft `#4b4348` | paper                  | **7.53:1**  | Secondary copy on paper             |
| paper-muted `#6b5f55`    | paper                  | **4.87:1**  | Meta labels on paper only           |
| red-deep `#8f0f1a`       | paper                  | **7.34:1**  | Red text/links on paper             |
| gold-deep `#7a4c0e`      | paper                  | **5.76:1**  | Gold labels on paper                |
| billiard red `#d8232f`   | paper                  | 3.93:1      | Large text/borders only on paper    |
| gold `#e9a13b`           | paper                  | **1.72:1**  | **Forbidden as text on paper**      |
| cream `#f4ebdd`          | ink `#0a090b`          | **16.82:1** | Body/display on ink bands           |
| muted `#8f8273`          | ink                    | 5.31:1      | Meta on ink                         |
| accent-text `#ff6b6f`    | ink                    | 7.18:1      | Small red text on ink               |
| gold-text `#f2b75c`      | ink                    | 11.07:1     | Gold labels on ink                  |
| cream-bright `#fff8ec`   | billiard red `#d8232f` | **4.73:1**  | Body + display on `.band--red`      |
| ink `#0a090b`            | bright red `#ff3b3f`   | **5.63:1**  | Body + display on `.band--red-loud` |
| ink-900 `#110f12`        | bright red             | 5.40:1      | Secondary copy on `.band--red-loud` |
| cream-bright             | red-deep `#8f0f1a`     | 8.84:1      | Deep-red contexts                   |
| gold-text (focus)        | ink                    | 11.07:1     | Focus ring on ink                   |
| ink (focus)              | paper                  | 15.64:1     | Focus ring on paper                 |

Rules that follow:

- **`.band--red` carries cream type only** — no ink body text, no gold/red small
  text (the band scope maps those signals to cream).
- **`.band--red-loud`** is the only red field that can carry ink small text; use
  it for the loudest one-band moment, not everywhere.
- Never use `--accent`/`--gold` raw values for small text on paper; the band
  scopes remap `--accent-text`/`--gold-text` to the safe deep values, so write
  component code against the semantic tokens.
- Selection: ink on paper / cream on ink; focus rings follow the band scope.

## Bands and rhythm

| Band              | Paints                                      | Typical content                                       |
| ----------------- | ------------------------------------------- | ----------------------------------------------------- |
| `.band--paper`    | `--paper-sheet`, ink type                   | Hero, manifesto, dense rules/tables, menu             |
| `.band--ink`      | ink, cream type                             | Photo collage band, quote/merch-like features, footer |
| `.band--red`      | billiard red `#d8232f`, cream type (4.73:1) | One CTA/events band per page                          |
| `.band--red-loud` | bright red `#ff3b3f`, ink type (5.63:1)     | Optional louder ticker/CTA band                       |

Composition rules:

- Start on paper (the sheet), alternate paper/ink, place 0–2 red bands per page.
- **Nested print blocks are scopes.** `.paper-block`, `.ink-block` and
  `.panel--paper` re-map the same semantic tokens as their parent band
  (`.band--paper` / `.band--ink`), so a `.label`/`.annotation` inside a cream
  strip on an ink band inverts to ink type (8.38:1 / 8.17:1) instead of keeping
  the ink band's cream tokens (1.58:1 / 2.43:1).
- **Red bands are a one-way scope.** They set cream-bright type (4.73:1) and
  re-map the raw cream tokens used by some section modules to cream-bright;
  small print inside a red band is forced to full opacity (a 90%-dimmed credit
  line drops to 4.06:1). Never place gold/red small text on red.
- Bands are hard-edged and full-width; never round, never inset with a gradient.
- Elements cross band boundaries: photo frames, stickers, numerals and labels are
  pulled up/down by `--band-pad` fractions (`.pull-up`, `.pull-up-lg`).
- Density target per band: a display headline, ≥2 annotation/label elements, one
  photographic print or table, one sticker/star/doodle — no naked paragraphs.
- Small-print columns (`.smallprint`) and `.fact` typography are first-class
  content, not filler.
- Only one paper sheet; the stage backdrop is never a section background.

## Poster typography, misregistration, annotation

- Display: **Oswald** condensed 300–700, uppercase, tracking −0.01…−0.025em,
  line-height 0.9. Sizes `--fs-poster-xl … --fs-poster-2xs` (see
  [typography.md](typography.md)).
- Misregistration ("ghost") is a print offset of 0.045–0.05em in red or ink:
  `.poster-title--ghost-red|--ghost-ink|--ghost-paper`.
- `.poster-title--outline` is a 2px stroke — Oswald has clean, non-overlapping
  contours, so outlines stay crisp at large sizes.
- Annotations are mono uppercase introduced by a colon (`.label`), Caveat
  handwriting (`.annotation`, `Note`), leader rules (`.leader`) and drawn arrows
  (`DoodleArrow`, `Scribble`).
- Density: in a band, cap decorative marks at roughly one sticker + one star +
  one doodle/annotation group; keep 1–3 duotone prints.

## Imagery

- Real venue photography only, committed locally and credited in
  [image-credits.md](image-credits.md); no stock, no AI imagery, no CDN hotlinks.
- **Duotone/halftone reprints**: the shared pipeline renders every key photo as
  `red` (ink→billiard red), `cream` (ink→warm cream) and `halftone` (coarse
  ink/red print screen) variants under `public/images/duotone/`. They are the
  default collage treatment; full colour is reserved for food prints in paper
  frames and the stage backdrop source.
- Prints live in `.paper-frame` (`--red`, `--taped`, `--small`) — paper mount,
  1px ink border, hard offset shadow, tape strips, slight rotations (±1.5–4deg).
  Use `Photo duotone="…"` with `print` for the multiply-on-paper look.
- No baked-in promo text in collage photos (breaks `/be` and `/en`); hero/feature
  photography must be text-free.
- Every photo has localized alt text; decorative crops are `aria-hidden`/`alt=""`.

## Texture and motion

- Textures: paper grain over the sheet (`--texture-paper-grain`), hatch
  (`.hatch`), stage noise (`--texture-grain`). Grain is low-opacity and never
  over interactive text at readable size.
- Motion stays restrained and physical: tickers scroll/pause on hover, photos
  and chips get a 2px tactile hover, `Reveal` fades/slides once on scroll.
  Durations `--dur-fast/--dur/--dur-slow`; no parallax, no scroll-jacking.
- `prefers-reduced-motion: reduce` disables tickers, floats and reveal
  transitions while keeping all content visible.

## Accessibility rules

- One `h1` per page (the poster headline), heading levels never skip.
- Text contrast per the table above; on red bands only cream/ink per the scope.
- Focus rings visible on paper (ink) and ink (gold) surfaces.
- Stickers/labels stay real text (not images); decorative SVGs are `aria-hidden`.
- The mobile menu and gallery lightbox stay keyboard-operable; album/lightbox
  and header work is unchanged from the behaviour specs.
- Density must not break reflow: no horizontal scroll at 390px; text stays
  zoomable (rem/clamp), overlapping decorations are absolutely positioned and
  may hide below 620px — never the reading content.

## Do / Don't

| Do                                                     | Don't                                                  |
| ------------------------------------------------------ | ------------------------------------------------------ |
| One paper sheet, visible dark stage margins            | Full-bleed paper on desktop, or multiple sheets        |
| Alternate paper/ink bands; 1–2 red bands               | Red as the main background or three red bands in a row |
| Giant Oswald caps with tight line-height               | Rounded friendly sans headings, letter-spaced caps     |
| Dense annotation: labels, stickers, smallprint         | Empty airy sections with one centred heading           |
| Duotone prints in taped paper frames                   | Full-colour stock photos, glassy rounded cards         |
| Gold as micro accent (stars, 18+, focus)               | Gold body text or gold blocks on paper                 |
| Misregistration shadows, hard offset shadows           | Soft glows, blur shadows, multi-hue gradients          |
| Elements crossing band edges by `--band-pad` fractions | Elements floating in random positions                  |
| Real facts as giant type (phone, address, hours)       | Invented prices/events, lorem, placeholder copy        |
| Everything responsive and AA-checked in BE/EN too      | Designing only the RU string at 1440                   |
