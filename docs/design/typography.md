# Typography — v3 "Paper & Ink"

Status: **implemented** (v3 "Paper & Ink", 2026-12-14). Owner: designer.
Related: [visual-language.md](visual-language.md) · [collage-system.md](collage-system.md) · [spec: visual language](../specs/visual-language.md)

v3 keeps the condensed poster voice and cuts it back: Oswald carries display
type, JetBrains Mono becomes the typewriter voice for small print and stamps,
Caveat is rare handwriting, Unbounded stays the tiny brand lockup. Fewer variants,
fewer sizes in play, more empty paper around the type. No new families.

## Families and roles

| Family             | Token            | Role                                                                                         | Weights            |
| ------------------ | ---------------- | -------------------------------------------------------------------------------------------- | ------------------ |
| **Oswald**         | `--font-poster`  | Poster display, headlines, subheads, buttons/CTA bars, tickers, tables' headers, giant facts | 300–700 (variable) |
| **Golos Text**     | `--font-body`    | Body copy, descriptions, menu text, table cells                                              | 400–900            |
| **JetBrains Mono** | `--font-mono`    | `: LABEL` annotations, micro text, numbers, coordinates, small print caps                    | 400–700            |
| **Caveat**         | `--font-hand`    | Handwritten margin notes, photo captions                                                     | 400–700            |
| **Unbounded**      | `--font-display` | Small brand lockup only (`MellWordmark`, `MellMark` wordmark)                                | 300–900            |

Fallback stacks: `'Arial Narrow'`, `'Helvetica Neue'` for poster; system sans for
body; `'Courier New'` for mono; generic cursive for Caveat. Fallbacks are
emergency-only (offline/very old browsers) and are never part of the design.

## Loading and preload

- Self-hosted woff2 subsets in `public/fonts/`, vendored by
  `scripts/fetch-fonts.py`: Unbounded, **Oswald**, Golos Text, Caveat, JetBrains
  Mono; Cyrillic / Cyrillic-ext / Latin / Latin-ext each.
- `src/styles/fonts.css` is generated — do not hand-edit; re-run the script.
- **Locale layout preload requirement** (frontend owner): add
  `/fonts/oswald-normal-cyrillic-300-700.woff2` and
  `/fonts/oswald-normal-latin-300-700.woff2` to the existing preload list (keep
  the Unbounded Cyrillic/Latin preloads for the lockup). Oswald is above the fold
  on every page; a late swap there is visible.
- `font-display: swap`, per-subset `unicode-range`, no external font requests.

## Type scale

| Token                                                                                   | Value                            | Class / use                                                                    |
| --------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------ |
| `--fs-poster-xl`                                                                        | `clamp(3.6rem, 10.2vw, 10.5rem)` | `.poster-title--xl` — hero statements                                          |
| `--fs-poster`                                                                           | `clamp(2.6rem, 6.8vw, 7rem)`     | `.poster-title` default — band headlines                                       |
| `--fs-poster-sm`                                                                        | `clamp(1.9rem, 4vw, 3.6rem)`     | `.poster-title--sm`, `SectionHeading` titles                                   |
| `--fs-poster-xs`                                                                        | `clamp(1.35rem, 2.4vw, 2rem)`    | `.poster-title--xs`, small band titles                                         |
| `--fs-poster-2xs`                                                                       | `clamp(1.1rem, 1.6vw, 1.4rem)`   | `.poster-lead`, buttons, CTA labels                                            |
| `--fs-smallprint`                                                                       | `0.7rem`                         | `.smallprint`, `.poster-smallprint`, step copy                                 |
| `--fs-tiny`                                                                             | `0.62rem`                        | `.label`, chips, table headers, ticker caps                                    |
| `--lh-poster`                                                                           | `0.9`                            | Poster display line-height                                                     |
| `--tracking-poster`                                                                     | `-0.01em`                        | Poster default tracking                                                        |
| `--tracking-poster-wide`                                                                | `0.04em`                         | Poster caps that need air (tickers, small caps)                                |
| `--fs-wordmark`                                                                         | `clamp(4.5rem, 19vw, 16rem)`     | Legacy `.wordmark` (Unbounded lockup) — v2 uses `BlobWordmark` for hero/footer |
| `--fs-lead` / `--fs-body` / `--fs-mono` / `--fs-quote` / `--fs-numeral` / `--fs-hand` … | v1 scale                         | Golos body, mono labels, Caveat notes, outlines                                |

`h1–h6` default to Oswald (`--font-poster`, 700, `--lh-poster`). Body copy default
is Golos Text at `--fs-body` / 1.6. Use the tokens; never raw sizes in modules.

## Leading and tracking

- Poster display: line-height 0.9–0.94, tracking −0.01 to −0.025em. Do not track
  tighter than `--tracking-poster` on long Cyrillic lines — collisions appear.
- Long multi-line headlines: `text-wrap: balance` is set on `h1–h6` and
  `.poster-title`; prefer manual `<br>` for 2–3-line poster splits (see hero spec).
- Body: 1.55–1.6, max `--measure` 58ch; small print 1.4–1.45.
- `: LABEL` mono annotations: uppercase, `--fs-tiny`, tracking 0.06em; the colon is
  rendered by `.label::before` — do not type it into the copy.
- Buttons/CTA: Oswald 500 uppercase, tracking 0.05em; CTA bar labels scale with
  the bar (`clamp(1.05rem, 2.4vw, 2rem)` at full width).

## Specimens

### Poster headline with notes and ghost print

```html
<p class="label">: НОВОГО ФОРМАТА</p>
<h1 class="poster-title poster-title--xl">
	ТВОЁ ЛЮБИМОЕ<br />
	ЗАВЕДЕНИЕ<br />
	<span class="poster-title--outline">В ГОРОДЕ</span>
</h1>
<p class="annotation">играй до утра →</p>
```

### Band heading, lead and small print

```html
<SectionHeading kicker="ЭТО МЕСТО" title="ГДЕ ИГРАЮТ БЕЗ НАПРЯЖЕНИЯ" ghost />
<p class="poster-lead">Красное сукно, приглушённый свет, PlayStation в углу…</p>
<div class="smallprint">
	<p>: РУССКИЙ И АМЕРИКАНСКИЙ БИЛЬЯРД</p>
	<p>: PLAYSTATION 5 ДО 4 ИГРОКОВ</p>
</div>
```

### Giant typographic fact

```html
<p class="label">: БРОНЬ СТОЛА</p>
<p class="fact">+375 33 992 44 44</p>
```

## The wordmark

Two different brand marks, two jobs:

- **`BlobWordmark`** (hero/footer/section accents): hand-drawn SVG, not type.
  Four bean letters built from capsule strokes + swelling circles, thin scribble
  loops and tiny spaced `M E L L` marks. Tones: `ink` (paper/red bands), `cream`
  and `red` (ink bands), `paper`, `outline` (flat bands). Props: `loops`,
  `labels`, `size` (`hero`/`band`/`accent`), `decorative`, `label`. Footer giant
  crop: wrap in `.blob-crop.blob-crop--bottom` (+ `--half`).
- **`MellWordmark` / `MellMark`** (header/footer lockup, favicon family):
  Unbounded 900 `MELL`, tight tracking; the small brand cue, never a hero
  headline in v2.

Rules: never stretch/letter-space the blob (it is an SVG); the blob is
brand-Latin only; keep `label="MELL"` so an `h1` around it has a text name; set
`decorative` only when a real text MELL is adjacent.

## Cyrillic, Belarusian, Latin

- Oswald's Cyrillic is narrower than Unbounded's; headline strings fit, but
  **Belarusian is the longest locale** — check `/be` first when setting `<br>`
  splits or nowrap chips.
- Poster display is uppercase; uppercase Cyrillic `Ё`, `Ў`, `І` read fine in
  Oswald. Do not manually hyphenate display type.
- Latin brand islands (`MELL`, `PS5`, `Instagram`, `18+`, coordinates) stay
  Latin inside localized copy.
- Outline type on Oswald is clean; still restrict outlines to short lines at
  ≥40px and never use outlines for body/labels.

## Accessibility

- Body text ≥16px with 1.6 leading; mono labels ≥11px using `--gold-text`,
  `--accent-text`, `--fg-dim`, `--muted` (ink) or the paper-scope equivalents.
- On red bands: cream type only (4.73:1); ink type only on `.band--red-loud`
  (5.63:1). Never gold/red small text on red.
- Stay in `rem`/`clamp`; no fixed px copy sizes; no text baked into images (the
  generated OG card duplicates title/description and has `ogAlt`).
- `.label::before` adds the colon for screen readers as text content — fine, but
  never make the colon the only label delimiter in interactive controls.

## Do / Don't

| Do                                             | Don't                                                      |
| ---------------------------------------------- | ---------------------------------------------------------- |
| Oswald uppercase for all display               | Use Unbounded as a headline face again                     |
| 2–3 manual line breaks in hero/band headlines  | Let a 6-word uppercase line wrap unattended at 390px       |
| `: LABEL` mono annotations via `.label`        | Type the colon manually or use gold body labels            |
| Caveat for one short human thought             | Caveat for body copy, labels or steps                      |
| Blob wordmark for the hero/footer mass         | Letter-space/stretch the blob or outline it at small sizes |
| Ghost offset 0.045–0.05em in red/ink           | Soft drop shadows or glow behind type                      |
| Preload Oswald cyr+lat in the locale layout    | New CDN fonts or another display face                      |
| Test `/be` (longest) and 390px before shipping | Design only the RU desktop string                          |

## v3 "Paper & Ink" rules

Status: implemented in tokens/components, applied by the section rebuild.

- **Oswald display only.** Headlines, subheads, CTA bar labels, giant facts,
  dish lists. Uppercase, `line-height: 0.9`–`1`, tight tracking. Do not use
  Unbounded as a headline.
- **One outlined line max.** `poster-title--outline` is allowed on a single line
  of the home hero descriptor. The v2 ghost/misregistration variants
  (`--ghost-red|--ghost-ink|--ghost-paper`) are **retired for v3 usage**: the
  classes still exist for compatibility but new layouts must not use them.
- **Typewriter small print.** `.typewriter` (JetBrains Mono, `--fs-typewriter`,
  `--tracking-typewriter`) replaces the shouting mono caps for credits, hours,
  addresses and stamp-like labels; `.label`/`: LABEL` stays for eyebrow labels.
- **Caveat rarity.** Handwriting is for print captions and at most one margin
  annotation per page; never body copy, never labels, never links.
- **Calmer scale.** The v3 spacing tokens (`--section-y`, `--band-pad`,
  `--band-gutter`, `--space-print-*`) open the layout; the v2 display scale
  stays but fewer sizes are used per band. Headlines may run large — the
  reference's giant blob and 3-word hero depend on it.
- **Contrast.** Paper/ink pairs from the measured table in
  [visual-language.md](visual-language.md): ink/paper 14.23:1, ink-soft 9.04:1,
  ink-mid 5.80:1, paper/ink 14.23:1, oxblood/paper 5.66:1, paper/oxblood
  6.20:1. `--muted` #8b8172 on paper is 2.94:1 → decorative/large only.
- **Stamps.** `.stamp` reuses JetBrains Mono caps at `--fs-stamp`; do not rotate
  body content — rotation is decorative (stamps, stars, taped prints, captions).
