# Typography — Mell

Status: **implemented** (2026-12-10). Owner: designer.
Related: [visual-language.md](visual-language.md) · [collage-system.md](collage-system.md) · [spec: visual language](../specs/visual-language.md)

Mell uses four self-hosted families, each with one job. The display face is the
brand; the body face is the reading voice; the hand is the human annotation; the
mono is the data layer.

## Families, roles and loading

| Family             | Token            | Role                                                   | Weights available  |
| ------------------ | ---------------- | ------------------------------------------------------ | ------------------ |
| **Unbounded**      | `--font-display` | Display headings, MELL wordmark, big numerals, marquee | 300–900 (variable) |
| **Golos Text**     | `--font-body`    | Body copy, leads, descriptions, menu text              | 400–900 (variable) |
| **Caveat**         | `--font-hand`    | Handwritten annotations, photo captions, quote marks   | 400–700 (variable) |
| **JetBrains Mono** | `--font-mono`    | Kickers, labels, buttons, data, coordinates, ticker    | 400–700 (variable) |

- Files live in `public/fonts` as `woff2`, split by subset (Cyrillic, Latin,
  Cyrillic-ext, Latin-ext) and vendored by `scripts/fetch-fonts.py`. Licences are
  SIL Open Font License 1.1 — see the script header.
- `src/styles/fonts.css` declares the `@font-face` rules with `font-display:
swap` and per-subset `unicode-range`. Do not edit it by hand; re-run the script.
- The locale layout (`src/app/[locale]/layout.tsx`) preloads only the core
  Cyrillic + Latin Unbounded and Golos Text subsets. Extra subsets and the hand/
  mono faces load through normal font loading.
- No CDN fonts, no Google Fonts requests, no `@import` from the network.

Fallback stacks in the tokens are emergency-only renders (`Arial Black`,
`Helvetica Neue`, a generic cursive, `Courier New`). They never appear on a
normal connection and must not be used to design around.

## Type scale

Sizes are fluid clamps stored as tokens. Use the token, never a raw size.

| Token                 | Value                            | Class / usage                                         |
| --------------------- | -------------------------------- | ----------------------------------------------------- |
| `--fs-wordmark`       | `clamp(4.5rem, 19vw, 16rem)`     | Home hero MELL (`.wordmark--hero`)                    |
| `--fs-display-xl`     | `clamp(4rem, 14vw, 12rem)`       | Oversized statement lines                             |
| `--fs-display`        | `clamp(3.2rem, 9vw, 8rem)`       | `.display-title--xl`                                  |
| `--fs-h1`             | `clamp(2.6rem, 6.4vw, 5.4rem)`   | Page `h1`, `.display-title--lg`, `.wordmark--display` |
| `--fs-h2`             | `clamp(2rem, 4.2vw, 3.6rem)`     | `.display-title` (default section heading)            |
| `--fs-h3`             | `clamp(1.4rem, 2.4vw, 2rem)`     | `.display-title--sm`, card titles                     |
| `--fs-h4`             | `clamp(1.1rem, 1.5vw, 1.35rem)`  | Small sub-headings                                    |
| `--fs-lead`           | `clamp(1.1rem, 1.5vw, 1.35rem)`  | `.lead`, intro paragraphs                             |
| `--fs-body`           | `clamp(1rem, 1.1vw, 1.1rem)`     | `body` default, paragraphs                            |
| `--fs-small`          | `0.95rem`                        | Compact lists, menu descriptions                      |
| `--fs-caption`        | `0.85rem`                        | Photo captions, footnotes                             |
| `--fs-micro`          | `0.8rem`                         | Very small data labels where mono is too wide         |
| `--fs-mono`           | `0.75rem`                        | `.mono`, `.kicker`, `.link-underline`                 |
| `--fs-tag`            | `0.7rem`                         | `.tag`, `.sticker` chips                              |
| `--fs-button`         | `0.78rem`                        | `.btn` label                                          |
| `--fs-button-sm`      | `0.72rem`                        | `.btn--small`                                         |
| `--fs-button-lg`      | `0.82rem`                        | `.btn--large`                                         |
| `--fs-quote`          | `clamp(1.6rem, 3.4vw, 2.6rem)`   | `.quote` (display sans quote)                         |
| `--fs-quote-hand`     | `clamp(1.9rem, 4.2vw, 3.2rem)`   | `.quote--hand`                                        |
| `--fs-hand`           | `clamp(1.2rem, 2vw, 1.6rem)`     | `.hand`, `.note`                                      |
| `--fs-hand-lg`        | `clamp(1.6rem, 3vw, 2.4rem)`     | `.hand--lg`                                           |
| `--fs-numeral`        | `clamp(2.8rem, 6vw, 5.2rem)`     | `.numeral` indices `01`–`04`                          |
| `--fs-marquee`        | `clamp(0.95rem, 1.6vw, 1.35rem)` | `.marquee__item`                                      |
| `--fs-photo-caption`  | `clamp(1.05rem, 1.4vw, 1.3rem)`  | `.photo-frame__caption`                               |
| `--fs-wordmark-brand` | `1.15rem`                        | Header/footer MELL (`MellWordmark size="brand"`)      |

## Leading and tracking

| Token                | Value      | Applied to                                            |
| -------------------- | ---------- | ----------------------------------------------------- |
| `--lh-display`       | `0.92`     | Display headings (`h1–h6` default, `.display-title`)  |
| `--lh-tight`         | `1.05`     | Small display titles (`.display-title--sm`), `.quote` |
| `--lh-snug`          | `1.35`     | Dense lists, table rows                               |
| `--lh-lead`          | `1.55`     | `.lead`                                               |
| `--lh-body`          | `1.6`      | `body` paragraphs                                     |
| `--tracking-tighter` | `-0.045em` | Hero wordmark, oversized numerals                     |
| `--tracking-display` | `-0.025em` | Display titles                                        |
| `--tracking-tight`   | `-0.01em`  | Small display titles                                  |
| `--tracking-normal`  | `0`        | Body, hand annotations                                |
| `--tracking-mono`    | `0.1em`    | `.mono` data labels                                   |
| `--tracking-label`   | `0.16em`   | `.kicker`, uppercase micro labels                     |
| `--tracking-button`  | `0.12em`   | Button labels                                         |
| `--tracking-tag`     | `0.08em`   | Tags and stickers                                     |
| `--tracking-marquee` | `0.08em`   | Marquee items                                         |

Display type is **uppercase** (`.display-title` applies `text-transform:
uppercase`); tiny mono labels are uppercase too. Golos Text body is **never**
uppercase, never letter-spaced negatively, never set in Unbounded.

## Specimens

### Display hierarchy

```html
<p class="kicker">Что внутри</p>
<h2 class="display-title">Четыре причины не уходить домой</h2>
<p class="lead">Всё в одном месте: играете, ужинаете и остаётесь до закрытия.</p>
```

- Kicker: JetBrains Mono 600, `--fs-mono`, `--tracking-label`, `--gold-text`.
- Title: Unbounded 700, `--fs-h2`, uppercase, `--lh-display`.
- Lead: Golos Text 400, `--fs-lead`, `--fg-dim`, max `--measure` 58ch.

Use `.display-title--xl` only for a deliberate oversized statement, at most once
per page. `SectionHeading` (`align="start|split|center"`) renders the
kicker/index/title/lead combination for you.

### The wordmark

MELL is always Unbounded 900, uppercase, `--tracking-tighter`, line-height 0.78.
Never letter-space it out, never use a system font, never put it on a photo
without a scrim or frame backing.

```tsx
<MellWordmark size="brand" />            // header/footer lockup
<MellWordmark size="display" variant="outline" />
<MellWordmark size="hero" variant="gradient" as="p" />
```

`variant="gradient"` uses the single-hue `--grad-display` (bright cream to aged
cream, clipped to text). `variant="outline"` uses `-webkit-text-stroke` — see the
caveat below.

### Annotations

Caveat is a **marginalia voice**, not body copy. One short thought per note,
ideally ≤ 40 characters, gold or cream, often tilted.

```tsx
<Note tone="gold" rotate="left" arrow="right">стол у окна</Note>
<p class="hand">Бильярд — это шахматы в движении</p>
```

Never set a paragraph in Caveat, never use it for navigation, form labels or
required information that only exists in the annotation.

### Data labels

```html
<p class="mono">53.1535° N · 24.4583° E</p>
<span class="tag tag--gold">Русский · американский</span>
<span class="sticker sticker--red">PS5</span>
```

JetBrains Mono uppercase, `--tracking-mono` or the tag/button tracking tokens.
Digits are tabular-friendly; coordinates, phone numbers, hours and indices stay
in mono so they read as data, not prose.

## Cyrillic, Belarusian and Latin

- Unbounded is **much wider in uppercase Cyrillic** than in Latin (measured
  ≈ 0.94em per Cyrillic capital vs ≈ 0.76em per Latin in the display sizes used
  by the generated OG cards). Cyrillic display lines therefore need shorter
  lines, smaller clamps or more line breaks; let `text-wrap: balance` help, and
  test `/be` first because Belarusian copy is usually the longest.
- Belarusian uses `ў`, `і`, `е` variants and can be longer than Russian; do not
  design a card, chip or button that only fits the Russian string. Buttons are
  `white-space: nowrap` — check the longest locale before adding a long label.
- Latin islands (MELL, PS5, Instagram, Google Maps, coordinates, `18+`) are
  allowed inside localized copy and are not translated. Keep them exactly as
  written.
- Do not manually hyphenate display type. Unbounded does not ship a hyphenation
  dictionary and broken display words look like mistakes.

## Outline type — accepted caveat

`-webkit-text-stroke` on Unbounded renders the font's underlying contour
construction, so at large sizes long outlined strings show faint internal lines
(e.g. Cyrillic `Д`, `В`, `А`). This is a property of this particular variable
font. Rules:

- Use outline for **short Latin/digit lockups** (`MELL`, `01`, `04`) at
  `--text-stroke-width` 1.5px, or for decorative marks where the "sketched"
  texture is acceptable.
- For long Cyrillic display lines prefer `.display-title--gradient` /
  `.gradient-text` or a plain solid cream line.
- Never outline body copy, labels or controls.

## Accessibility

- Body copy is `--fs-body` 16–17.6px with 1.6 leading — never below 16px for
  reading paragraphs.
- Small text (mono labels, tags, captions) is 11–13px and only uses AA-safe token
  pairs: `--gold-text`, `--accent-text`, `--fg-dim`, `--muted` on ink;
  `--paper-gold-text`, `--paper-accent-text`, `--paper-fg-dim`,
  `--paper-muted` on cream. See the contrast table in
  [visual-language.md](visual-language.md).
- Do not use text-as-image for content. The only text baked into images is the
  generated OG card, which duplicates the page's title/description and is
  described by the `ogAlt` alt text.
- Honour user font scaling: sizes are in `rem`/`clamp`, never fixed `px` for
  copy. `clamp()` keeps the 390px layout readable without horizontal scroll.
- Underline links that are not obviously links; the mono `.link-underline`
  pattern draws its rule on hover/focus, so also keep the label itself
  descriptive (`Смотреть меню`, not `Подробнее`).

## Do / Don't

| Do                                                  | Don't                                                    |
| --------------------------------------------------- | -------------------------------------------------------- |
| Use Unbounded uppercase for display, tight tracking | Substitute a system sans for Unbounded                   |
| Keep Golos Text 400–500 for reading, 1.6 leading    | Set paragraphs in mono or Caveat                         |
| One display idea per viewport                       | Stack three equal display headlines                      |
| Use `--fs-*`, `--lh-*`, `--tracking-*` tokens       | Hardcode `font-size: 42px` / `letter-spacing: 1px`       |
| Let Caveat annotate, not explain                    | Use Caveat for headings, labels or body                  |
| Uppercase only display and short mono labels        | Uppercase long body copy or menu descriptions            |
| Localize and test `/be` (longest strings)           | Design to the Russian string and let Belarusian overflow |
| Keep Latin brand islands as written (`MELL`, `PS5`) | Transliterate the wordmark                               |
