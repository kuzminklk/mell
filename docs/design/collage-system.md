# Collage system — tokens, primitives, composition

Status: **implemented** (2026-12-10). Owner: designer.
Related: [visual-language.md](visual-language.md) · [typography.md](typography.md) · [spec](../specs/visual-language.md)

This is the contract between the design system and every section component. If a
section needs something that is not here, message the designer instead of
inventing a private variant — the design system is expected to grow here, not in
`src/components/sections/**`.

## File map

| Path                                                                                                                       | What lives there                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/styles/tokens.css`                                                                                                    | Raw palette, semantic tokens, type scale, layout, motion, effects, surface scopes                         |
| `src/styles/base.css`                                                                                                      | Reset, document defaults, focus/selection/scrollbar, layout utilities, reduced-motion/no-script fallbacks |
| `src/styles/components.css`                                                                                                | Global class vocabulary (this document)                                                                   |
| `src/components/brand/MellMark.tsx`                                                                                        | Ball + M lockup                                                                                           |
| `src/components/brand/MellWordmark.tsx`                                                                                    | MELL wordmark treatment                                                                                   |
| `src/components/brand/Starburst.tsx`                                                                                       | Hand-drawn starburst SVG                                                                                  |
| `src/components/brand/Tape.tsx`                                                                                            | Torn paper tape label                                                                                     |
| `src/components/brand/Sticker.tsx`                                                                                         | Paper sticker chip                                                                                        |
| `src/components/brand/Note.tsx`                                                                                            | Caveat annotation with optional drawn arrow                                                               |
| `src/components/ui/SectionHeading.tsx`                                                                                     | Kicker/index + display title + lead/aside heading                                                         |
| `src/components/ui/Reveal.tsx`                                                                                             | Client scroll reveal (IntersectionObserver)                                                               |
| `src/components/ui/Marquee.tsx`                                                                                            | Running ticker strip                                                                                      |
| `src/components/ui/Photo.tsx`                                                                                              | next/image wrapper with frames, tones, captions                                                           |
| `src/components/ui/ArrowIcon.tsx`                                                                                          | Small outbound arrow                                                                                      |
| `public/favicon.svg`, `public/icon.png`, `public/apple-icon.png`, `public/brand/mell-mark.svg`, `public/og/{ru,be,en}.png` | Generated brand assets (`scripts/generate-brand-assets.py`)                                               |

Surface scopes (`.surface-paper`, `.surface-felt`) are declared in
`tokens.css` (they remap semantic tokens) and painted in `components.css`.

## Tokens

Read `src/styles/tokens.css` for the full list; these are the ones sections use
most. Never copy a raw value out of the token file.

### Surfaces and text

`--bg` · `--bg-deep` · `--bg-raised` · `--bg-soft` · `--bg-felt` ·
`--fg` · `--fg-strong` · `--fg-dim` · `--muted` · `--muted-strong` ·
`--paper` · `--paper-fg` · `--paper-fg-dim` · `--paper-muted`

### Accents, lines, effects

`--accent` · `--accent-bright` · `--accent-deep` · `--accent-text` ·
`--accent-contrast` · `--accent-ink` · `--accent-soft` ·
`--gold` · `--gold-bright` · `--gold-text` · `--gold-deep` ·
`--paper-accent-text` · `--paper-gold-text` ·
`--line` · `--line-strong` · `--line-faint` · `--line-red` · `--line-gold` · `--line-felt` ·
`--scrim` · `--scrim-strong` · `--glow-red` · `--glow-gold` · `--glow-red-soft` ·
`--focus-color` · `--focus-width` · `--focus-offset` · `--selection-bg` · `--selection-fg`

### Gradients and textures

`--grad-display` · `--grad-red-spot` · `--grad-gold-spot` · `--grad-felt` ·
`--grad-ink-fade` · `--grad-ink-fade-up` · `--grad-paper-warm` ·
`--texture-grain` · `--texture-halftone` · `--grain-opacity` · `--halftone-opacity`

### Type, layout, motion, effects

`--fs-*`, `--lh-*`, `--tracking-*`, `--weight-*`, `--measure*` (see
[typography.md](typography.md)) ·
`--container`, `--container-wide`, `--container-narrow`, `--gutter`, `--section-y`,
`--header-h`, `--space-3xs`…`--space-2xl` ·
`--ease-out`, `--ease-in-out`, `--ease-spring`, `--ease-collage`, `--dur-instant`,
`--dur-fast`, `--dur`, `--dur-slow`, `--dur-marquee`, `--dur-float`, `--stagger`,
`--reveal-shift` ·
`--shadow-card`, `--shadow-photo`, `--shadow-sticker`, `--shadow-lift`,
`--shadow-offset-red`, `--shadow-offset-gold`, `--shadow-offset-cream` ·
`--radius-sm`, `--radius`, `--radius-pill` ·
`--tilt-left`, `--tilt-right`, `--tilt-left-lg`, `--tilt-right-lg` ·
`--text-stroke-width`

## Global class vocabulary

### Layout and surfaces

| Class                                                  | Purpose                                              |
| ------------------------------------------------------ | ---------------------------------------------------- |
| `.container`, `.container--wide`, `.container--narrow` | Centred page gutters (1440 / 1680 / 1040 max widths) |
| `.section`, `.section--tight`                          | Vertical section rhythm                              |
| `.full-bleed`                                          | Breaks a block to full viewport width                |
| `.measure`, `.measure--narrow`                         | Reading measure (58ch / 46ch)                        |
| `.surface-paper` / `.section--paper`                   | Cream paper surface + inverted semantic tokens       |
| `.surface-felt` / `.section--felt`                     | Dark red felt wash + felt hairlines                  |
| `.surface-raised` / `.section--raised`                 | Raised ink surface                                   |
| `.surface-deep` / `.section--deep`                     | Deepest ink surface                                  |
| `.sr-only`, `.skip-link`                               | Accessibility utilities (base layer)                 |

Surface scopes paint in this order: raised/deep → felt → paper. Paper is the
strongest intent, so `section section--raised surface-paper` resolves to cream.
Inside `.surface-paper`, plain `.panel` is a light paper card (background tokens
remap); use `.surface-deep` or `.panel--felt` for a dark block on paper.

### Controls

| Class                                                               | Purpose                                            |
| ------------------------------------------------------------------- | -------------------------------------------------- |
| `.btn`, `.btn--primary`, `.btn--gold`, `.btn--ghost`, `.btn--paper` | Button variants; one primary per view              |
| `.btn--small`, `.btn--large`                                        | Button sizes                                       |
| `.link-underline`                                                   | Mono uppercase link with a drawn underline         |
| `.link-accent`                                                      | Inline red text link on ink (paper-safe via scope) |

### Labels and chips

| Class                                                                                                          | Purpose                                             |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `.kicker`, `.kicker--plain`, `.kicker--red`                                                                    | Gold mono label with a leading rule                 |
| `.mono`, `.muted`, `.hand`, `.hand--lg`                                                                        | Data label / muted text / Caveat annotation         |
| `.tag`, `.tag--gold`, `.tag--red`, `.tag--solid`                                                               | Small pill tags                                     |
| `.sticker`, `.sticker--red`, `.sticker--cream`, `.sticker--ink`, `.sticker--flat`, `.sticker--tilt-left/right` | Paper sticker chips                                 |
| `.tape`, `.tape--gold`, `.tape--red`, `.tape--ink`, `.tape--tilt-right`, `.tape--tilt-none`                    | Torn tape strips (set `--tape-rotate` to fine-tune) |
| `.note`, `.note--gold/red/cream/muted`, `.note--rotate-left/right`                                             | Caveat annotation + optional `.note__arrow`         |
| `.live-dot`                                                                                                    | Small pulsing red "open now" signal                 |

### Type treatments

| Class                                                                             | Purpose                                                                                        |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `.display-title`, `--xl`, `--lg`, `--sm`, `--tight`                               | Unbounded display heading sizes                                                                |
| `.display-title--gradient`, `.gradient-text`                                      | Cream gradient clipped to text                                                                 |
| `.display-title--outline`, `.outline-text`                                        | Stroked outline type (short Latin/digit lockups; see caveat in [typography.md](typography.md)) |
| `.lead`, `.lead--narrow`, `.quote`, `.quote--hand`                                | Body lead and pull quotes                                                                      |
| `.numeral`, `.numeral--outline`, `.numeral--red`, `.numeral--gold`                | Oversized `01`–`04` indices                                                                    |
| `.wordmark`, `.wordmark--brand`, `--display`, `--hero`, `--outline`, `--gradient` | MELL wordmark sizes/treatments                                                                 |

### Photography

| Class                                              | Purpose                                                                |
| -------------------------------------------------- | ---------------------------------------------------------------------- |
| `.photo-frame`, `.photo-frame--red/--gold/--cream` | Framed figure: hairline border + photo shadow + offset coloured shadow |
| `.photo-frame__media`, `.photo-frame__caption`     | Frame media wrapper / Caveat caption                                   |
| `.photo-figure`                                    | Bare `<figure>` wrapper when only a caption is wanted                  |
| `.photo-mono`, `.photo-warm`, `.photo-duotone`     | Photo tone treatments (`filter`)                                       |

### Decoration and motion

| Class                                                          | Purpose                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `.grain`, `.halftone`                                          | Pseudo-element grain / dot-screen overlays on a positioned parent        |
| `.tilt-left`, `.tilt-right`, `.tilt-left-lg`, `.tilt-right-lg` | Tokenized rotations                                                      |
| `.float`, `.float--slow`, `.float--reverse`                    | Slow float animation (composes with tilt via individual transform props) |
| `.marquee`, `.marquee__track`, `.marquee__item`                | Ticker strip (see `Marquee` below)                                       |
| `.marquee--paper`, `.marquee--red`, `.marquee--big`            | Ticker colour/size variants                                              |
| `[data-reveal]`, `[data-revealed]`                             | Scroll-reveal CSS contract (use `Reveal`)                                |

The marquee loop relies on two identical halves and a `-50%` translation; spacing
lives on `.marquee__item` (margin), not on the track gap, so the seam is
invisible. Reuse `.marquee` markup only if you replicate that structure — or use
the `Marquee` component.

## React primitives

All brand/UI primitives are server components unless marked client. Decorative
SVGs are `aria-hidden` and `focusable="false"`; only pass meaningful alt text
through `Photo`.

### `MellMark` — ball + M lockup

```tsx
import MellMark from '@/components/brand/MellMark';

<MellMark size={38} />                        // header/footer emblem
<MellMark size={44} tone="gold" />            // on cream paper / dark panels
<MellMark size={40} decorative={false} />     // standalone, exposes aria-label="Mell"
```

Props: `size` (px, default 36), `className`, `decorative` (default true),
`tone` (`red` default | `gold` | `cream`). The same ball path data is reused for
`public/favicon.svg` and `public/brand/mell-mark.svg`; keep them in sync when
changing the mark.

### `MellWordmark` — MELL wordmark

```tsx
<MellWordmark size="brand" />                          // header/footer
<MellWordmark size="hero" variant="gradient" as="p" /> // home hero
<MellWordmark size="display" variant="outline" />
```

Props: `size` (`brand` | `display` | `hero`), `variant` (`solid` | `outline` |
`gradient`), `as` (`span` | `div` | `p`), `className`. The text is the literal
brand name `MELL` (brand exception to the no-hardcoded-copy rule).

### `Starburst`

```tsx
<Starburst size={92} variant="sparkle" />     // gold sparkle over a photo
<Starburst size={40} variant="rays" />        // fine sunburst
<Starburst size={64} />                       // default irregular burst, 12 spikes
```

Props: `size`, `className`, `spikes` (burst/rays only), `variant` (`burst` |
`sparkle` | `rays`). Colour comes from `currentColor`; set it with a token
(`color: var(--gold)`) on the class. Jitter is deterministic so SSR and client
match.

### `Tape`, `Sticker`, `Note`

```tsx
<Tape tone="gold" tilt="right">RED FELT</Tape>
<Sticker tone="red">PS5</Sticker>
<Sticker tone="cream" tilt="left">18+</Sticker>
<Note tone="gold" rotate="left" arrow="right">стол у окна</Note>
<Note tone="red" arrow="down-left">бронь</Note>
```

- `Tape` props: `children`, `tone` (`cream` | `gold` | `red` | `ink`), `tilt`
  (`left` | `right` | `none`), `decorative` (default false — tape text is
  readable by default), `className`.
- `Sticker` props: `children`, `tone` (`gold` | `red` | `cream` | `ink`), `tilt`
  (`left` | `right` | `none`), `className`.
- `Note` props: `children`, `tone` (`gold` | `red` | `cream` | `muted`), `arrow`
  (`left` | `right` | `down-left` | `down-right` | `none`), `rotate`
  (`none` | `left` | `right`), `as` (`p` | `span` | `div`), `className`. Use it
  for one short localized thought; never for body copy or required information.

### `SectionHeading`

```tsx
import SectionHeading from '@/components/ui/SectionHeading';

<SectionHeading
	kicker={t('home.experiences.kicker')}
	index="02"
	title={t('home.experiences.title')}
	lead={t('home.experiences.lead')}
	aside={<Sticker tone="gold">{t('home.experiences.cta')}</Sticker>}
	align="split"
/>;
```

Props: `kicker?`, `index?`, `title` (ReactNode), `lead?`, `aside?`, `align`
(`start` default | `split` | `center`), `id?`, `as` (`h2` default | `h3`),
`className`, `titleClassName`. Renders a mono index (`--accent-text`) + kicker +
display title, with lead/aside in the right column for `split` and centred for
`center`. Server component.

### `Reveal`

```tsx
import Reveal from '@/components/ui/Reveal';

<Reveal variant="up" delay={80}>
	<div className="panel">…</div>
</Reveal>;
```

Props: `children`, `as` (`div` default | `section` | `article` | `figure` | `li` |
`span`), `variant` (`up` default | `fade` | `rise` | `clip`), `delay` (ms,
`--reveal-delay`), `threshold` (0.18 default), `once` (true default), `className`.

Contract: `[data-reveal]` starts hidden (opacity/translate); the observer sets
`data-revealed="true"`. Only the `clip` variant touches `clip-path`, so
overflowing collage pieces (negative-top numerals, tape, rotated photo shadows)
are never sliced by a reveal wrapper. `prefers-reduced-motion` and `noscript`
force everything visible. Never put the only copy of a fact inside a reveal.

### `Marquee`

```tsx
import Marquee from '@/components/ui/Marquee';

const items = t.raw('home.hero.marquee') as string[];
<Marquee items={items} speed="slow" variant="default" />;
```

Props: `items` (ReactNode[]), `speed` (`slow` | `normal` | `fast`), `variant`
(`default` | `paper` | `red` | `big`), `reverse`, `ariaHidden` (true default),
`className`. Renders items twice; the duplicate is `aria-hidden`. Pauses on
hover/focus and stops under reduced motion. Use short localized words.

### `Photo`

```tsx
import Photo from '@/components/ui/Photo';

<Photo
  image={HERO.room}
  alt={t('home.hero.caption')}
  sizes="(max-width: 900px) 70vw, 28vw"
  priority
/>
<Photo
  image={PAGE.playBilliard}
  alt={t('play.hero.caption')}
  tone="mono"
  frame="red"
  tilt="left"
  caption={t('play.billiard.note')}
  grain
/>
```

Props: `image` (`ImageAsset` from `@/content/media`), `alt`, `sizes?`,
`priority?`, `className?` (still applied to the `<img>`, so existing
crop/aspect-ratio classes keep working), `tone` (`none` | `mono` | `warm` |
`duotone`), `frame` (`none` default | `ink` | `red` | `gold` | `cream`), `tilt`
(`none` | `left` | `right` | `left-lg` | `right-lg`), `caption?` (Caveat
figcaption), `grain?` (frame overlay). Without `frame`/`caption` it renders a
bare `next/image` exactly as before.

### `ArrowIcon`

```tsx
<ArrowIcon size={12} />
```

Decorative 14px outbound arrow used inside buttons/links. Props: `size`,
`className`. It nudges on button hover via `.btn svg`.

## Composition recipes

### 1. Hero collage

- One `h1` with `<MellWordmark size="hero" variant="gradient" />` (the wordmark
  is the h1 text; add an `.sr-only` tagline inside the same heading if the visible
  tagline is decorative).
- Copy column: `.kicker` → display wordmark → Caveat tagline → `.lead` →
  `.btn.btn--primary` + `.btn.btn--ghost`.
- Photo column: a positioning wrapper with one `.photo-frame--red` main photo
  (`tilt="right"`), one smaller `.photo-frame--gold` photo (`tilt="left"`), a
  `Starburst` and one `Sticker`. Overlap the frames; never stack more than two
  photos plus two scraps.
- Under the hero: `.marquee` strip with localized service words.

### 2. Editorial split heading

```tsx
<SectionHeading align="split" kicker="…" title="…" lead="…" />
```

Use for manifesto/experiences/menu intros. 7/5 split, title 16–20ch, lead at the
bottom right. Add one scrap (starburst or sticker) in the `aside` if the section
feels empty.

### 3. Numbered experience cards

- Card: `.panel` or `.panel--felt`, optional `.grain`.
- `.numeral` `01`–`04` positioned to break the top edge (`position: absolute;
top: -1.3rem`), wrapped in an overflow-visible parent.
- Photo at top of the card (`.photo-frame`, red or gold offset), title
  `.display-title--sm`, copy, `.tag` row.
- Hover: lift the photo frame 2–4px, no colour flash on the whole card.

### 4. Paper inversion

- One section per page gets `.surface-paper` (plus `.section`).
- Inside: kicker, display title, lead, `.panel` cards (light on paper), one
  `.btn--primary` and mono data.
- Pair it with a full-colour or warm photo grid for contrast. Never nest paper in
  paper; never use gold text directly on paper without the scope's
  `--paper-gold-text`.

### 5. Felt game section

- `.surface-felt` + `.section`; hairlines use `--line-felt`.
- Big photo of the felt/table, `.numeral` index, `.hand` annotation, `.tag` with
  the game format.
- Rotate one frame by `--tilt-left-lg`; keep body copy unrotated.

### 6. Gallery strip

- Three to six framed photos with alternating small rotations (`tilt-left`,
  `tilt-right`, `-lg` on every other card), one `.photo-frame--red` plus one
  `.photo-frame--gold` maximum, captions in Caveat.
- `.link-underline` “вся галерея” at the end; optional `.numeral--outline`
  watermark behind the first card.

### 7. Ticker band

- `<Marquee variant="paper" speed="slow" items={...} />` between two sections
  for a paper cut; `variant="red"` only for booking/phone strips.
- Do not stack two marquees directly; keep one band per two screens.

### 8. Booking / visit block

- `.surface-raised` or `.surface-paper`, phone as `.display-title` or large mono,
  `.btn--primary` tel link, Instagram `.link-underline`, hours from
  `src/content/venue.ts`.
- One `Note` pointing at the phone, one `Sticker` with “бронь”. No forms.

## Extending the system

1. **Token first.** New colour, size, spacing or motion value goes into
   `tokens.css` with a role comment; components never introduce raw hex, px type
   sizes or durations.
2. **Class second.** Shared patterns go into `components.css` with a modifier
   (`--gold`, `--paper`), documented here. Keep names additive; existing names
   are a public API used by other teammates' modules.
3. **Component third.** If a pattern needs markup/semantics, add a primitive in
   `src/components/brand/` or `src/components/ui/`, server-first, with typed
   props and `aria-hidden` decoration.
4. **Surface-aware by default.** A primitive must work under `.surface-paper`
   and `.surface-felt` without overrides; test both before adding.
5. **Contrast check.** Any new foreground/background pair needs a measured ratio
   ≥ 4.5:1 (small text) or ≥ 3:1 (large text/UI) on the surface it appears on.
   Add the row to the contrast table in [visual-language.md](visual-language.md).
6. **Document it here** in the same change: classes, props, one snippet.

Do not add a new font, UI kit, animation library, Tailwind, CSS-in-JS or a
third-party icon set. Do not edit `public/images` or `messages/` from a design
change.

## Accessibility contract for primitives

- `Starburst`, `ArrowIcon`, `Note`'s arrow, `Photo` grain overlays are decorative
  and `aria-hidden`.
- `MellMark` is decorative by default; pass `decorative={false}` only when it is
  the sole brand cue and add an adjacent label otherwise.
- `Photo` requires `alt`; pass localized copy from the catalogues. Use `alt=""`
  only for purely decorative crops that repeat adjacent text.
- `Reveal` never hides content from assistive technology; it only animates
  opacity/transform, and reduced motion/no-script force visibility.
- `Marquee` is `aria-hidden` by default because it duplicates short words already
  present in the page. If a ticker carries unique information, set
  `ariaHidden={false}` and keep it short.
- Buttons keep a visible focus ring from `:focus-visible` (`--focus-color`
  remaps to ink on paper). Do not add `outline: none`.
- One `h1` per page; `SectionHeading` defaults to `h2`, use `as="h3"` for nested
  sections, never skip levels.
- Rotated text: never rotate body copy, labels, buttons or links. Rotation is for
  decorative frames and chips only.

## Brand and OG assets

Generated by `scripts/generate-brand-assets.py`; `scripts/generate-og.py` is an
alias for the OG-only pass.

| Output                       | Size     | Notes                                                                           |
| ---------------------------- | -------- | ------------------------------------------------------------------------------- |
| `public/favicon.svg`         | 64×64    | Ink rounded tile, red billiard ball, cream M; hand-maintained SVG in the script |
| `public/icon.png`            | 512×512  | Same artwork, rasterised                                                        |
| `public/apple-icon.png`      | 180×180  | Opaque tile (no transparency under the iOS mask)                                |
| `public/brand/mell-mark.svg` | 48×48    | Transparent reusable ball mark                                                  |
| `public/og/ru.png`           | 1200×630 | Russian Open Graph card                                                         |
| `public/og/be.png`           | 1200×630 | Belarusian card                                                                 |
| `public/og/en.png`           | 1200×630 | English card                                                                    |

**Method.** The script composes standalone HTML in `.cache/brand-render/`, loads
the site's own WOFF2 subsets from `public/fonts` and venue WebP from
`public/images` over `file://`, and rasterises with headless Chrome
(`/usr/bin/google-chrome --headless=new --no-sandbox … --screenshot`). Pillow
then normalises/optimises the PNGs and the script asserts the exact dimensions.
No network requests; Chrome is only a local renderer. `CHROME_BIN` overrides the
binary path.

**OG copy.** Read from `messages/{locale}.json` so the cards follow the
catalogues: `home.hero.kicker`, `home.hero.tagline`, `home.hero.book`,
`home.hero.marquee`, `common.openFrom`, `common.city`,
`home.experiences.items[0].tag`. Photo/phone/Instagram come from
`src/content/media.ts`-adjacent constants and `src/lib/site.ts` (read with a
regex; no imports). Where a catalogue value is still identical to Russian, the
per-locale fallback in the script is used, so an untranslated `/be` or `/en`
card never ships Russian text. A guard also rejects stale "daily"/"ежедневно"
opening claims: the confirmed schedule closes Tuesday–Wednesday, so the card
annotates hours (e.g. `Пн, Чт–Вс с 14:00`) instead of claiming daily opening.

**Photo choice.** `MAIN_PHOTOS` / `SECOND_PHOTOS` are preference lists of venue
photo basenames; the first existing file wins. Choose real photos with no
baked-in promo text. Update the lists if the content owner renames the curation.

**Verification.** Open the generated PNGs and inspect them (the design ticket
requires visual confirmation of all three locales), check dimensions, and
confirm the header wordmark, localized `lounge bar · city`, hours annotation and
two real photos are all present.

## Do / Don't (system level)

| Do                                                                   | Don't                                                       |
| -------------------------------------------------------------------- | ----------------------------------------------------------- |
| Compose from `.btn`, `.panel`, `.photo-frame`, `SectionHeading` etc. | Re-implement buttons/headings/frames inside section modules |
| Add tokens/classes/primitive in this system                          | Patch a one-off style in a section that others will copy    |
| Use surface scopes to invert a whole section                         | Hand-flip individual colours per component                  |
| Keep the `Photo` API backward compatible (`className` on img)        | Change an existing primitive prop signature without asking  |
| Test paper + ink surfaces for every new primitive                    | Assume dark-only                                            |
| One primary red action, one paper section, a few scraps              | Red buttons everywhere, paper everywhere, sticker overload  |
| Regenerate brand/OG assets with the script                           | Edit generated PNGs by hand                                 |
