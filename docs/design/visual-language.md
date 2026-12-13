# Visual language — v3 "Paper & Ink"

Status: **implemented** (v3 "Paper & Ink", 2026-12-14). Owner: designer.
Related: [typography.md](typography.md) ·
[collage-system.md](collage-system.md) · [reference-analysis.md](reference-analysis.md) ·
[ADR-0008 input notes](adr-0008-input.md). Supersedes the visual layer of the
v2 poster-sheet rules (v3 released and verified on 2026-12-14).

## Concept

A monochrome, aged-paper collage-zine print world for a billiard lounge bar:
**one paper stock + ink**, one sparse oxblood accent, real photos reprinted as
ink-on-paper or coarse halftone and pasted on the sheet like cut-outs. The
reference's actual character is two-tone print plus **restraint**: big type, big
shapes, generous empty paper, very few elements. Less is the brief.

- Dominant surface: aged paper. Second voice: warm near-black ink. Third colour:
  a single oxblood print red used once or twice per page at most.
- Physical paper collage: thick paper borders, hard offset shadows, slight
  rotations, torn edges, masking tape, rubber stamps, crop marks.
- Retro print: halftone dots, xerox grain, condensed grotesk, typewriter small
  print. Flat ink only — no gradients, glows, glass or multi-hue.

## Palette (raw tokens, `src/styles/tokens.css`)

| Role           | Token                     | Value     | Use                                                                      |
| -------------- | ------------------------- | --------- | ------------------------------------------------------------------------ |
| Paper (sheet)  | `--raw-paper-warm`        | `#e9e1cf` | Sheet stock, paper bands, cut-out borders                                |
| Paper light    | `--raw-paper`             | `#f2ebd9` | Highlights, chips, print mounts                                          |
| Paper deep     | `--raw-paper-deep`        | `#ded3bc` | Shadows, tape, secondary paper                                           |
| Ink            | `--raw-ink-950`           | `#16130f` | Type, CTA bars, blob wordmark                                            |
| Ink deep       | `--raw-ink-1000`          | `#0b0907` | Stage backdrop, deepest bands                                            |
| Ink soft       | `--raw-ink-700`           | `#3d372e` | Secondary type in paper scopes                                           |
| Ink mid        | `--raw-paper-ink-muted`   | `#5c5347` | Muted labels on paper (AA safe)                                          |
| Ink muted      | `--raw-ink-600`/`--muted` | `#8b8172` | Decorative rules/large meta only — **2.94:1 on paper, never small text** |
| Oxblood        | `--raw-red`               | `#a3261b` | The ONE accent: primary CTA, one stamp                                   |
| Oxblood deep   | `--raw-red-deep`          | `#7e1c14` | Oxblood text on paper                                                    |
| Oxblood bright | `--raw-red-bright`        | `#b93426` | Borders/large shapes only                                                |

Retired: gold (`--gold*` tokens now resolve to warm ink), billiard red bands
(`.band--red`/`.band--red-loud` render as ink), coloured duotones, green/blue UI
hues, gradients and glows. Raw hex lives only in `tokens.css` and generated
assets.

## Measured contrast (WCAG 2.x, computed)

| Foreground             | Background            | Ratio       | Rule                                              |
| ---------------------- | --------------------- | ----------- | ------------------------------------------------- |
| ink `#16130f`          | paper `#e9e1cf`       | **14.23:1** | Default paper-band type                           |
| ink `#16130f`          | paper light `#f2ebd9` | **15.57:1** | Paper blocks, chips                               |
| ink soft `#3d372e`     | paper                 | **9.04:1**  | `--fg-dim` secondary type on paper                |
| ink mid `#5c5347`      | paper                 | **5.80:1**  | `--muted` on paper, small labels                  |
| paper `#e9e1cf`        | ink `#16130f`         | **14.23:1** | Ink-band type                                     |
| paper deep `#ded3bc`   | ink                   | **12.48:1** | `--fg-dim` on ink                                 |
| oxblood `#a3261b`      | paper                 | **5.66:1**  | Stamp/label accent on paper (≥AA)                 |
| oxblood deep `#7e1c14` | paper                 | **7.82:1**  | Oxblood small text on paper                       |
| paper light            | oxblood `#a3261b`     | **6.20:1**  | The single oxblood surface band/CTA               |
| ink muted `#8b8172`    | paper                 | 2.94:1      | **Decorative/large only** — never body/small text |
| oxblood bright         | ink                   | 3.16:1      | Large/borders only; never small text              |

Scopes remap semantic tokens, never individual components: `.sheet`,
`.band--paper`, `.surface-paper`, `.paper-block`, `.panel--paper` = paper + ink
type; `.band--ink`, `.surface-deep`, `.ink-block` = ink + paper type;
`.band--oxblood`/`.surface-oxblood` = paper type on oxblood (one per page max).
Deprecated red-band classes render as ink and must not be used in new work.

## Bands and composition

- One sheet (`.sheet`) on the ink stage, big margins, one ink shadow.
- Alternate only two surfaces: paper and ink. Bands are few and large; more
  paper between elements, fewer bands. The oxblood surface is optional and
  appears at most once per page.
- **Hero budget (hard):** shell nav, 3 eyebrow words, 2-line descriptor (at most
  one outlined line), giant blob wordmark, 4 small labels with leader rules, one
  black CTA bar (+0–1 typewriter small-print line). **No photo in the hero.**
- **Per-band budget:** ≤6 element groups; max 1 rough star, ≤2 sticker-like
  labels, ≤1 stamp, ≤1 tape, ≤1 crop marks frame; nothing else.
- **Per page:** ≤1 oxblood element; no tickers (optionally one thin strip
  site-wide); no ghost/misregistration title variants; no gold.
- Home reduction targets (measured against the v2 build): page height
  ~10 437px → 6 000–7 000px at 1440, bands 7 → ≤6 (hero + 5), tickers 4 → 0–1,
  stickers 20 → ≤6, CTA bars 11 → ≤4, mono prints 12 → ≤6. Band archetypes:
  local prototype `.cache/design-v3/bands.md` (git-ignored, not linked).

## Collage grammar

Photos look cut out and pasted: `.cutout` = thick paper border + hard offset
shadow + slight rotation (+ optional `.cutout--taped` masking tape, `.cutout--torn` default
rough silhouette or `.torn-all--a|b|c` variants). Mount on paper bands, occasionally on ink bands with
`--shadow-hard` tuned by scope. Handwritten captions (Caveat) sit under prints.
Stamps (`.stamp`) and crop marks (`.cropmarks`) are tiny print furniture used
sparingly; torn paper strips (`.torn`, `.torn-all`) are deterministic clip-path
silhouettes. Never rotate body copy, labels or links.

## Photography

Real venue photography only, reprinted locally by `scripts/generate-print.py`
(deterministic, Pillow): `<base>-ink` (ink-on-paper duotone, default) and
`<base>-halftone` (coarse newsprint dot screen, for texture) in
`public/images/print/`, all 24 originals, ≤120 KiB each. Use
`Photo treatment="ink|halftone"`; `duotone` is deprecated v2 compatibility. Full
colour is only for food prints and only rarely. Never stock/AI imagery, never
hotlink Instagram CDN, never bake promo text into a collage image.

## Typography

Oswald condensed display (headlines, CTA bars, facts), Golos Text body, JetBrains
Mono typewriter small print/stamps, Caveat rare handwriting, Unbounded only the
tiny brand lockup. No new families. Ghost variants are retired; one outlined line
is allowed in the home hero only. See [typography.md](typography.md).

## Accessibility and motion

WCAG AA on every pair above; semantic landmarks; one `h1`; visible focus; the
skip link and focus styles stay; keyboard menu/lightbox. Photos keep meaningful
localized alt text; decorative SVG (blob lettering when labelled elsewhere,
stars, grain, backdrop) is `aria-hidden`. `prefers-reduced-motion` disables
non-essential motion. Tables keep real `<table>`/`<th>` and closed days as text.
