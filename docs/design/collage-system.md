# Collage system — "Paper & Ink" primitives (v3)

Status: **implemented** (v3 "Paper & Ink", 2026-12-14; v2 primitives remain as legacy reference). Owner: designer.
Related: [reference-analysis.md](reference-analysis.md) · [visual-language.md](visual-language.md) · [typography.md](typography.md)

This is the contract between the design system and every section. v2 is
additive: all v1 class names still work, but display type, chips, buttons and the
page shell are re-skinned in the poster language and new primitives are added.
Need something that is not here? Message the designer instead of inventing a
private variant.

## v3 "Paper & Ink" (current) — new contract

Status: **implemented**. The v2 material
below still documents every class/component that remains compatible (legacy
names keep working, the palette is remapped), but **new work must use the v3
grammar** in this section. Docs: [visual-language.md](visual-language.md),
[typography.md](typography.md), [ADR-0008 input](adr-0008-input.md).

### Tokens

All v2 token names remain, remapped to the monochrome palette in
`src/styles/tokens.css`: aged paper (`--raw-paper-warm|--raw-paper|--raw-paper-deep`),
ink (`--raw-ink-1000…600`, `--raw-paper-ink*` for paper-scope text), one oxblood
accent (`--raw-red`, `--raw-red-deep`, `--raw-red-bright`). Gold tokens resolve to
warm ink (retired); glows resolve to nothing; gradients are flat; shadows are hard
print offsets. New print rhythm tokens: `--section-y`, `--band-pad`,
`--band-gutter`, `--space-print-{2xs,xs,sm,md,lg,xl,2xl}`, `--collage-gap`,
`--cutout-border/--cutout-pad`, `--stamp-pad`, `--crop-len/--crop-offset/--crop-color`,
`--halftone-opacity/--xerox-opacity`, `--fs-typewriter/--fs-stamp`.

### Surface scopes

- Paper + ink type: `.sheet`, `.band--paper`, `.surface-paper`, `.paper-block`,
  `.panel--paper`.
- Ink + paper type: `.band--ink`, `.surface-deep`, `.ink-block`.
- Oxblood + paper type: `.band--oxblood`, `.surface-oxblood` — the single loud
  accent moment, max once per page (6.20:1).
- Deprecated and retired: `.band--red`, `.band--red-loud` (render as ink; do not
  use), gold tokens, coloured duotone photos, ghost title variants, tickers
  (optional one thin strip site-wide only).

### New print-collage utilities

| Class                                                      | What it does                                                                                                                                                                              |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.torn`, `.torn--a                                         | b                                                                                                                                                                                         | c`  | Dedicated paper strip with rough top/bottom edges (deterministic clip-path + hard drop shadow); `.torn--flat` removes the shadow |
| `.torn-all--a                                              | b                                                                                                                                                                                         | c`  | Rough paper silhouette on every edge (for `.cutout--torn` / print mounts)                                                        |
| `.cutout`                                                  | Cut-out print frame: thick paper border, hard offset shadow, slight rotation; `.cutout--taped` adds masking tape; `--sm`, `--lg`, `--torn`, `--flat`; `.cutout__caption` = Caveat caption |
| `.stamp`                                                   | Rubber stamp; `--red` (oxblood), `--solid`, `--round`, `--lg`, `--flat`                                                                                                                   |
| `.cropmarks`                                               | Four hairline registration marks outside the box; `--tight`, `--on-ink`                                                                                                                   |
| `.xerox`, `.halftone-soft`                                 | Flat print texture overlays (`::after`), never on small text                                                                                                                              |
| `.print-ink`, `.print-halftone`                            | Plain-image fallbacks for the mono print files                                                                                                                                            |
| `.typewriter`                                              | Typewriter mono small print                                                                                                                                                               |
| `.band--airy`, `.band--calm`, `.print-stack`, `.print-gap` | Calmer spacing presets                                                                                                                                                                    |

### New/changed components

- `Photo` — **`treatment="ink" | "halftone"`** now takes precedence and serves
  `/images/print/<base>-<treatment>.webp` (same intrinsic dimensions). `duotone`
  remains the deprecated v2 fallback; plain usage renders the original.
- `Starburst` — `variant="rough"` is the ONE v3 ornament (hand-cut five-point
  star, one per band max). `spiked`/`sparkle`/`rays`/`burst` are v2 legacy.
- `Stamp` (brand) — `tone="ink|red"`, `solid`, `round`, `size="sm|md|lg"`,
  `rotate`; children are the localized label.
- `CropMarks` (ui) — `tone="ink|paper"`, `tight`, wraps children.
- Unchanged: `BlobWordmark` (tones still work; on paper use `ink`, on ink use
  `cream`/`paper`; `red` now means oxblood), `Sticker`, `Tape`, `Note`,
  `SectionHeading`, `CtaBar`, `NumberChip`, `Reveal`, `MobileMenu` etc.

### Monochrome print pipeline

`scripts/generate-print.py` (Pillow only, deterministic, no network) writes
`public/images/print/<base>-ink.webp` and `<base>-halftone.webp` for all 24
committed photos: `events-table`, `gallery-01…12`, `hero-barista`,
`hero-billiard`, `hero-controller`, `hero-room`, `menu-burger`, `menu-dessert`,
`menu-drink`, `menu-pasta`, `play-billiard`, `play-ps5`, `visit-entrance`.
48 files, ≤120 KiB each, originals untouched.
`python3 scripts/generate-print.py --check` validates presence/aspect/budget;
`--only <names>` regenerates a subset.

### Band archetypes and budgets

Prototype `.cache/design-v3/bands.md` + screenshots (`hero-1440.png`,
`archetypes-1440.png`, `full-390.png`, `footer-1440.png`). Home = hero + max 6
bands; per-band ≤6 element groups; per page ≤1 oxblood element; ≤1 rough star per
band; ≤1 stamp, ≤1 tape, ≤1 cropmarks frame per band; ≤6 mono prints on the home
page; no tickers/ghost variants/gold/red bands. Hero shows only nav, 3 eyebrow
words, 2-line descriptor (max one outlined line), blob wordmark, 4 label+leader
pairs, one black CTA bar (+0–1 small-print line) and **no photo**.

---

## File map

| Path                                                                                                           | What lives there                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/tokens.css`                                                                                        | Raw palette (ink/paper/red/gold), semantic tokens, poster type scale, band + sheet scopes, print effects, textures                      |
| `src/styles/base.css`                                                                                          | Reset, document defaults, focus/selection/scrollbar, layout utilities, reduced-motion/no-script fallbacks                               |
| `src/styles/components.css`                                                                                    | v1 primitives + the v2 poster system appended below (stage/sheet/bands, poster type, annotation kit, tables, frames, tickers, CTA bars) |
| `src/styles/fonts.css`                                                                                         | Generated `@font-face` for Unbounded, Oswald, Golos Text, Caveat, JetBrains Mono                                                        |
| `src/components/brand/BlobWordmark.tsx`                                                                        | Blobby MELL SVG wordmark (hero/footer/accent)                                                                                           |
| `src/components/brand/Doodles.tsx`                                                                             | `DoodleArrow`, `Scribble`, `Paperclip`, `PrintStar`                                                                                     |
| `src/components/brand/{MellMark,MellWordmark,Starburst,Sticker,Tape,Note}.tsx`                                 | Brand marks and print scraps (restyled chips/tape)                                                                                      |
| `src/components/ui/{StageBackdrop,NumberChip,CtaBar,Ticker,SectionHeading,Reveal,Marquee,Photo,ArrowIcon}.tsx` | Layout/print UI primitives                                                                                                              |
| `public/images/duotone/`                                                                                       | Generated duotone/halftone reprints (script: `scripts/generate-duotone.py`)                                                             |
| `.cache/design-v2/`                                                                                            | Local-only prototype used during the v2 build (git-ignored, not shipped; the shipped pages are the reference)                           |

## Page shell

```tsx
<div className="stage">
	<StageBackdrop image={HERO.room} priority />
	<div className="sheet">
		<Header />
		<main>{/* posters bands */}</main>
		<Footer />
	</div>
</div>
```

- `.stage` — dark stage; `padding-block: var(--sheet-margin)` for the visible
  margins; collapses at ≤720px.
- `.sheet` — the warm paper poster: `width: min(100% - 2*--sheet-margin, 1560px)`,
  hard shadow, `overflow: clip`, paper grain overlay; paper token scope.
- `StageBackdrop` — fixed, decorative (`aria-hidden`) dark venue photo + scrim.
- Locale layout must preload Oswald cyr+lat (see [typography.md](typography.md)).

## Bands

| Class                                                   | Surface                                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| `.band`                                                 | Print band base: `padding-block: var(--band-pad)`; add one surface modifier |
| `.band--paper`                                          | Warm paper + ink tokens (sheet default)                                     |
| `.band--ink`                                            | Ink + cream tokens                                                          |
| `.band--red`                                            | Billiard red + cream tokens (AA 4.73:1; no small red/gold type)             |
| `.band--red-loud`                                       | Bright red + ink tokens (AA 5.63:1)                                         |
| `.band__inner`                                          | Max container + `--band-gutter` inline padding                              |
| `.band--flush` / `--tight` / `--bleed` / `--border-top` | Zero/compact padding, no inner max, top hairline                            |

Every band modifier re-maps the semantic tokens (text, muted, lines, accent-text,
gold-text, focus, table rules), so `.label`, `.lead`, `.poster-table`, `.btn`,
`Panel` etc. invert automatically. Do not colour-flip individual components.

**Nested blocks are scopes too.** `.paper-block`, `.ink-block` and
`.panel--paper` re-map the same tokens as their parent band, so a paper strip
inside an ink band renders ink labels/annotations (8.38:1 / 8.17:1) rather than
cream-on-cream. `.band--red` additionally maps the raw cream tokens to
cream-bright (4.73:1) and forces small print/annotations to full opacity, because
the base cream pair is 4.23:1 and dimming drops it to 4.06:1.

## Tokens

Read `src/styles/tokens.css` for the full list. v2 additions most used:

- **Paper/sheet**: `--raw-paper`, `--raw-paper-warm`, `--raw-paper-deep`,
  `--paper-sheet`, `--paper-sheet-light`, `--paper-sheet-deep`, `--paper-ink`,
  `--stage-bg`, `--stage-scrim`, `--sheet-max`, `--sheet-margin`, `--sheet-shadow`,
  `--band-pad`, `--band-gutter`.
- **Poster type**: `--font-poster`, `--fs-poster-xl|--poster|--sm|--xs|--2xs`,
  `--lh-poster`, `--tracking-poster`, `--tracking-poster-wide`, `--weight-poster`,
  `--fs-smallprint`, `--fs-tiny`.
- **Print**: `--ghost-x/y`, `--ghost-red|--ghost-ink|--ghost-paper`,
  `--shadow-hard`, `--shadow-hard-red`, `--sticker-border`, `--paper-grain-opacity`,
  `--texture-paper-grain`, `--texture-hatch`, `--table-line`, `--table-line-strong`.
- Plus all v1 tokens (ink/cream/red/gold, lines, glows, motion, effects).

## Class vocabulary

### Poster type

`.poster-title` (+ `--xl|--lg|--sm|--xs`, `--thin|--regular|--medium`,
`--tight|--wide`, `--outline`, `--ghost-red|--ghost-ink|--ghost-paper`,
`--highlight`), `.poster-lead`, `.poster-body`, `.poster-smallprint`,
`.smallprint` (+ `--2|--4`), `.fact` (+ `--mono`), `.upsell`, `.highlight`
(+ `--red|--ink|--paper`). Legacy `.display-title`, `.lead`, `.quote`,
`.numeral` continue to work and now render in Oswald poster style.

### Annotation kit

- `.label` — mono uppercase `: LABEL` (colon via `::before`); modifiers
  `--asterisk`, `--plus`, `--dim`, `--red`, `--lg`.
- `.annotation` — Caveat handwritten; `Note` component for drawn-arrow notes.
- `.leader`, `.leader--dotted`, `.leader--soft` — leader rules.
- `.rule--ink`, `.rule--dotted` — print rules (v1 `.rule` still there).
- `.sticker` — paper chip + 1px ink border; tones `--cream` (default), `--ink`,
  `--red`, `--gold`, `--outline`; sizes `--sm`, `--lg`; tilt `--flat`,
  `--tilt-left`, `--tilt-right`.
- `.tape` (+ `--red|--ink|--gold`, `--tilt-right|--tilt-none`) — paper tape.
- `.num-chip` (+ `--paper|--red`, `--lg`) — black circle number.
- `.step` / `.step__body` — numbered step rows (pair with `.num-chip`, dotted
  rail in section CSS).
- `.doodle` colour helpers: `.doodle-ink`, `.doodle-red`, `.doodle-paper`,
  `.doodle-dim`, `.doodle-star`.
- `.cta-bar` (+ `--paper|--red`, `--sm`, `--inline`) — black print CTA bar.
- `.ticker`, `.ticker__track`, `.ticker__item`, `.ticker__star` (+ `--paper|--red`,
  `--lg`, `data-speed`, `data-reverse`).

### Tables, frames, textures, composition

- `.poster-table` (+ auto-inverting `th`), `.time-cell` (+ `--closed`),
  `.cell--closed`.
- `.paper-frame` (+ `--red`, `--flat`, `--small`, `--taped`),
  `.paper-frame__caption`, `.img-print`; v1 `.photo-frame*` still works.
- `.grain-paper`, `.hatch`, `.ink-block`, `.paper-block`, `.bordered`.
- `.pull-up`/`.pull-up-lg`, `.pull-down`/`.pull-down-lg` (cross-band overlaps),
  `.crop-box`, `.cols-2`, `.cols-3`.
- `.blob-wordmark` (+ `--hero|--band|--accent`), `.blob-crop`,
  `.blob-crop--bottom`, `.blob-crop--half`.
- Legacy v1 shell: `.container*`, `.section*`, `.surface-*`, `.btn*` (re-skinned
  square poster buttons, `--ink` added), `.kicker`, `.tag`, `.panel`, `.marquee`,
  `.photo-*`, `[data-reveal]`, `.tilt-*`, `.float*`, `.live-dot`.

## Components

Props are final; treat them as the API.

### `BlobWordmark` (brand)

```tsx
<BlobWordmark tone="ink" size="hero" />                 // hero on paper
<BlobWordmark tone="cream" size="band" />               // ink band
<BlobWordmark tone="outline" loops={false} labels={false} size="accent" />
<div className="blob-crop blob-crop--bottom">
  <BlobWordmark tone="cream" size="hero" />
</div>
```

Props: `tone` (`ink` | `cream` | `paper` | `red` | `outline`), `loops?`,
`labels?`, `label?` (default `MELL`, accessible name), `decorative?`, `size`
(`hero` | `band` | `accent`), `as` (`div` | `span`), `className`. Renders an
aria-labelled wrapper + aria-hidden SVG, so it can sit inside an `h1`.
Rule: `ink` on paper/red bands, `cream`/`red` on ink bands, `outline` on flat
paper only (the cut-out assumes the band background).

### `Doodles` (brand)

```tsx
<DoodleArrow variant="loop" flip={false} size={120} />
<Scribble variant="underline" size={220} />
<Paperclip size={34} />
<PrintStar size={14} />
```

`DoodleArrow`: `variant` (`loop` | `curve` | `hook`), `flip`, `size`,
`strokeWidth`, `className` (colour via `.doodle-*` or inline token colour).
`Scribble`: `variant` (`underline` | `double` | `circle`), `size`, `strokeWidth`.
`Paperclip`: `size`, `className`. `PrintStar`: `size`, `className`.
All decorative and `aria-hidden`.

### `Starburst` (brand)

```tsx
<Starburst variant="spiked" size={88} className="doodle-red" />
<Starburst variant="spiked" outline size={66} />
<Starburst variant="sparkle" size={40} />
```

Props: `size`, `spikes`, `variant` (`spiked` new poster default | `sparkle` |
`burst` | `rays`), `outline`, `className`; colour via `currentColor`.

### `Sticker` / `Tape` / `Note` (brand)

```tsx
<Sticker tone="ink" size="lg">ЗАБРОНИРОВАТЬ</Sticker>
<Sticker tone="red" tilt="right" size="sm">PS5</Sticker>
<Tape tone="cream" tilt="left">RED FELT · SINCE 2021</Tape>
<Note tone="gold" rotate="left" arrow="right">играй до утра</Note>
```

`Sticker`: `tone` (`cream` | `ink` | `red` | `gold` | `outline`), `tilt`, `size`
(`sm` | `md` | `lg`). `Tape`: `tone` (`cream` | `gold` | `red` | `ink`), `tilt`,
`decorative?`. `Note`: `tone` (`gold` | `red` | `cream` | `muted`), `arrow`
(`left` | `right` | `down-left` | `down-right` | `none`), `rotate`, `as`.

### `SectionHeading` (ui)

```tsx
<SectionHeading
	kicker="ЭТО МЕСТО"
	index="01"
	title="ГДЕ ИГРАЮТ БЕЗ НАПРЯЖЕНИЯ"
	lead="…"
	aside={<Sticker>…</Sticker>}
	align="split"
	ghost
/>
```

Props: `kicker?`, `index?`, `title`, `lead?`, `aside?`, `align` (`start` |
`split` | `center`), `ghost?` (misregistration shadow), `id?`, `as` (`h2` | `h3`),
`className`, `titleClassName`. Renders `index` as a circle chip + `: LABEL`
kicker + poster title.

### `NumberChip` (ui)

```tsx
<NumberChip n="1" tone="ink" size="md" />
```

Props: `n`, `tone` (`ink` | `paper` | `red`), `size` (`md` | `lg`),
`decorative?`, `className`.

### `CtaBar` (ui)

```tsx
<CtaBar href="tel:+375339924444">ЗАБРОНИРОВАТЬ СТОЛ</CtaBar>
<CtaBar tone="paper" size="sm" arrows="out">ПОЗВОНИТЬ</CtaBar>
<span className="cta-bar cta-bar--inline">…</span>
```

Props: `children`, `href?` (anchor when present; external gets
`target=_blank rel=noreferrer`), `tone` (`ink` | `paper` | `red`), `size`
(`bar` | `sm` | `inline`), `arrows` (`in` | `out` | `none`), `className`.
Arrows are decorative; the label is real text.

### `Ticker` (ui)

```tsx
<Ticker items={services} tone="ink" size="lg" speed="slow" />
```

Props: `items` (`ReactNode[]`), `speed` (`slow` | `normal` | `fast`), `tone`
(`ink` | `paper` | `red`), `size` (`md` | `lg`), `reverse`, `ariaHidden`
(default true), `className`. Stars are rendered between items; the second copy is
aria-hidden; pauses on hover/focus; stops under reduced motion.

### `StageBackdrop` (ui)

```tsx
<StageBackdrop image={HERO.room} priority />
```

Props: `image?`, `priority?`, `className`. Fixed `aria-hidden` backdrop: dark
venue photo + scrim. Place once in the layout.

### `Photo` (ui) — v1 compatible + v2 duotone

```tsx
<Photo image={GALLERY[0]} alt={…} duotone="red" print frame="none" />
<figure className="paper-frame paper-frame--red tilt-left">
  <Photo image={PLAY.billiard} alt={…} duotone="halftone" />
  <figcaption className="paper-frame__caption">{caption}</figcaption>
</figure>
```

Existing props (`image`, `alt`, `sizes`, `priority`, `className` on the `<img>`)
are unchanged. New: `duotone` (`red` | `cream` | `halftone`) derives
`/images/duotone/<name>-<variant>.webp` from the original asset name (same
aspect ratio; `media.ts` untouched), and `print` applies `.img-print`
(multiply). Combine with `.paper-frame` for the mounted print look.

### Reveal / Marquee / MellMark / MellWordmark / ArrowIcon

Unchanged APIs from v1. `Reveal` (`as`, `variant` up|fade|rise|clip, `delay`,
`threshold`, `once`, `className`) is the only scroll-motion primitive; `Marquee`
remains for legacy v1 tickers (v2 uses `Ticker`). `MellMark`/`MellWordmark` keep
their props and Unbounded type for the small lockup.

## Composition recipes

### Hero (see the shipped `src/components/sections/home/Hero.tsx` and the composition rules above)

Paper band: header rail (`.label` nav + ink `Sticker` CTA) → spread `: LABEL`s →
right-aligned Oswald headline with `.poster-title--outline` last line →
full-width `BlobWordmark tone="ink" size="hero"` with a red sticker, a Caveat
annotation and one gold `Starburst` on/near the blobs → 4-column `: LABEL` strip
→ full-width `CtaBar` → `Ticker`.

### Ink collage band

1.05/0.95 grid: left an overlapping stack of 3 `.paper-frame` prints (red/cream
duotone, `--taped`, tilts, hard shadows), a spiked star and a tape label; right
`: LABEL` + poster headline + light `.quote` + `.poster-body` + `.smallprint` +
`CtaBar`. Keep the collage within 28–34rem height; captions in Caveat.

### Dense paper band (facts, rules, hours)

1.12/0.88 grid: left `: LABEL ЧАСЫ РАБОТЫ` + `.poster-table` (closed cells
`.time-cell--closed`) + a 3-step `.step` chain on a dotted rail with `DoodleArrow`
between steps; right border-left aside with `.fact` phone, `.poster-smallprint`,
red `CtaBar size="sm"`, `18+` sticker and a Caveat note, a star in the corner.

### Red CTA band

Cream type on billiard red: `: LABEL` + large poster headline with outline third
line, `.smallprint--2` of event formats, paper `CtaBar`, `18+`/city chip. One per
page, never adjacent to the ink footer without a paper/or ticker separation.

### Footer

Ink band: 4 small-print columns (about/contact/sections/map) + giant
`.blob-crop.blob-crop--bottom` cream `BlobWordmark` cut by the sheet edge. No
bottom padding on the band.

### Inner pages

Same sheet; each route opens with a paper or ink poster header band (label +
Oswald headline + intro + 1–2 duotone prints or a fact strip) and continues with
bands (e.g. /play: ink game band → paper rules band; /menu: paper categories →
red hookah/CTA; /visit: paper facts + hours table + ink map/links band).

## Duotone photography pipeline

`scripts/generate-duotone.py` (PIL only, deterministic, no network):

- Reads `public/images/<name>.webp` (originals untouched), limits to 1400px.
- Writes `public/images/duotone/<name>-red.webp` (ink→billiard red duotone),
  `<name>-cream.webp` (ink→warm cream), `<name>-halftone.webp` (coarse ink/red
  dot print; capped at 1000px max side).
- Normalises contrast (`autocontrast`), colourises via `ImageOps.colorize`,
  halftone = cream dot screen blended with the red duotone; saves WebP with a
  size budget loop (≤120 KB each, quality then dimension fallback).
- Naming contract: **`/images/duotone/<base>-<variant>.webp`**,
  `variant ∈ red | cream | halftone`; `<base>` is the original basename.
  `Photo duotone=…` builds exactly this path.
- 20 keys × 3 variants = 60 files: hero-room, hero-billiard, hero-controller,
  hero-barista, play-billiard, play-ps5, menu-burger, menu-pasta and **all
  twelve** gallery photos (gallery-01…gallery-12, so the gallery contact sheet
  and overlapping collage bands always have a reprint available by index).
- `python3 scripts/generate-duotone.py --check` validates the manifest: every
  expected file exists, keeps the source aspect ratio and fits the 120 KiB
  budget (exit code 1 on any problem).
- Re-run after content re-curates photography; the script skips missing files.

## Brand and OG assets

`scripts/generate-brand-assets.py` composes the brand surface from the site's own
WOFF2 subsets and venue photography (local HTML in `.cache/brand-render/`,
rasterised by headless Chrome; no network). `scripts/generate-og.py` is the
OG-only alias; `--og-only` / `--icons-only` flags exist.

| Output                                 | Design                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------- |
| `public/favicon.svg`                   | 64px warm-paper rounded tile with the red ball + cream M (MellMark) — legible at 16px |
| `public/icon.png`                      | 512×512 opaque paper app tile, same ball+M mark                                       |
| `public/apple-icon.png`                | 180×180 opaque paper tile, same mark                                                  |
| `public/brand/mell-mark.svg`           | 48px transparent ball + M lockup mark                                                 |
| `public/brand/blob-mark.svg`           | 400px transparent blobby M (v2 wordmark letterform, no scribble loop)                 |
| `public/og/ru.png`, `be.png`, `en.png` | 1200×630 v2 poster-sheet cards (below)                                                |

**OG poster-sheet card.** Warm paper sheet with grain pinned over the dark
duotone venue backdrop (visible margins), a 46px black **star masthead ticker**
with the phone number, the `MELL / lounge bar` rail + red CTA sticker + locale
code, `: LABEL` kickers built from `poster.shared.kickerLine1/2` + city, a
three-line Oswald poster headline from `poster.shared.eyebrow` (last line
outlined), the `meta.ogAlt` tagline, a black `→ CTA ←` bar, three taped
`.paper-frame` duotone prints (red / cream / halftone) with hard offset shadows
and tape, gold and red spiky stars, a red city sticker, and the blobby MELL
wordmark cropped by the sheet's bottom edge. Hours appear as a Caveat annotation.

**Copy sources and guards.** `poster.shared.*` (kicker lines, eyebrow words, CTA,
ticker), `meta.ogAlt` (tagline), `common.city`, `common.openFrom` (hours); phone
and Instagram come from `src/lib/site.ts`. Guards: any "daily/ежедневно" hours
claim is replaced with the localized fallback (Tue–Wed closed is the venue fact);
Be/En values identical to Russian fall back to localized copy, and the En card
rejects Cyrillic values. Outputs are dimension-asserted (1200×630) and kept
≤600 KiB with a palette-quantize fallback; icons are clean RGB PNGs (no grain) so
they stay small and crisp.

Regenerate after a photo re-curation or copy change:

```bash
python3 scripts/generate-brand-assets.py       # icons + OG cards
python3 scripts/generate-og.py                 # OG cards only
```

## Extending the system

1. **Token first**: new colour/size/space/motion value in `tokens.css` with a
   role comment; never raw hex or px type in modules.
2. **Band-aware**: a primitive must work on paper, ink and red scopes without
   per-component overrides; test all three.
3. **Class second**: shared pattern → modifier in `components.css` documented
   here; keep existing names (other owners already consume them).
4. **Component third**: typed props, server-first, decorative SVG aria-hidden,
   accessible name where the visual carries content.
5. **Contrast check**: add measured ratios to [visual-language.md](visual-language.md).
6. **Document in the same change.**

Do not add fonts, UI kits, animation libraries, Tailwind/CSS-in-JS, third-party
iconsets, runtime image processing, or edit `messages/`/`src/content/`.

## Accessibility contract

- Decorative: all doodles, stars, blob SVG, `PrintStar`, `ticker` second copy,
  stage backdrop, paper grain/hatch overlays, `Photo` grain.
- `BlobWordmark` exposes `role="img" aria-label={label}`; inside an `h1` that
  gives the heading its text name; `decorative` hides it only when real MELL
  text is adjacent.
- `Sticker`/`Tape`/`.label`/`CtaBar` labels are real text; CTA bars are links
  when they act (`tel:`, Instagram, routes) with visible focus.
- `CtaBar` `href` external → `target=_blank rel=noreferrer`.
- Ticker is `aria-hidden` by default (short repeated words exist elsewhere); set
  `ariaHidden={false}` only if it carries unique info.
- Tables are real `<table>` with `<th>`; closed cells are text ("ЗАКРЫТО"), not
  colour-only.
- Rotation is decorative only — never rotate body copy, labels, buttons, links.
- `Reveal` never hides content from AT and is visible under reduced motion/no-JS;
  focus states follow each band's `--focus-color`.

## Do / Don't

| Do                                                                            | Don't                                             |
| ----------------------------------------------------------------------------- | ------------------------------------------------- |
| Compose from `.band`, `.poster-title`, `.paper-frame`, `.cta-bar`, components | Re-implement poster pieces inside section modules |
| Alternate paper/ink bands and pull elements across edges                      | Airy monotone sections                            |
| Use duotone reprints in `.paper-frame`                                        | Full-colour stock photos in glassy cards          |
| `: LABEL` mono annotations and smallprint columns                             | Paragraph walls without labels                    |
| One red band + one primary CTA per view                                       | Red buttons and red bands everywhere              |
| Keep chips/stars/notes to a few per viewport                                  | Sticker confetti                                  |
| Test paper/ink/red scopes + `/be` + 390px                                     | Assume dark-only, RU-only, desktop-only           |
