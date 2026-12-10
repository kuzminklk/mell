# Visual language — late-night collage

Status: **implemented** (2026-12-10). Owner: designer.
Related: [spec](../specs/visual-language.md) · [ADR 0003](../decisions/0003-late-night-collage-visual-language.md) · [typography.md](typography.md) · [collage-system.md](collage-system.md)

## The idea

Mell is a lounge bar and billiard club in Volkovysk: red felt, warm tungsten
lamps, PlayStation in the corner, hookah and kitchen until late. The site should
feel like the room after dark — **a collage pinned to a black wall, not a
nightclub template**.

Everything starts from four values: billiard-room ink `#0a090b`, cream paper
`#f4ebdd`, the red of the felt `#d8232f`, and the tungsten gold of the logo
`#e9a13b`. Type is loud in display sizes and quiet in reading sizes. Photography
comes from the venue itself. Decoration is physical and imperfect: rotated
frames, offset shadows, torn tape, starbursts, ticker strips, oversized indices.

The collage is assembled, not scattered. Each viewport gets:

1. **one anchor** — an oversized display line or a full-bleed photo;
2. **one accent** — a red primary action or a red felt surface, never both
   competing;
3. **two or three scraps** — a starburst, a tape/sticker label, an annotation —
   placed to overlap the edges of the anchor, not floating in empty space.

## How the KIKS reference was adapted (not copied)

The art-direction study was the KIKS billiard-club concept on Behance. It was
used to extract composition rules; none of its assets, copy, palette or type are
in this repository.

| Borrowed from the reference                                | Replaced with Mell's own                                                               |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Collage layering: photos, type and stickers overlapping    | Same layering, but built from Mell's real photography                                  |
| Oversized display lettering as the main compositional mass | Unbounded 700–900 — a real Cyrillic-capable variable face, not custom blobby lettering |
| Mono micro-labels and data rails                           | JetBrains Mono labels, the header rail, coordinates and the ticker                     |
| Handwritten marginalia and drawn arrows                    | Caveat annotations (`Note`), gold or cream, one thought each                           |
| Tape strips and sticker chips                              | `.tape` / `.sticker`, using gold/red/cream paper stock                                 |
| Starburst marks                                            | `Starburst` with irregular, deterministic spikes — hand-drawn feel, no randomness      |
| Ticker marquees of service words                           | `Marquee` with localized service words from the catalogue                              |
| Monochrome / duotone photography                           | Real venue photos under warm-mono and felt-red duotone treatments                      |
| Asymmetric editorial grids and numbered room labels        | Split headings, oversized `01`–`04` indices, 7/5 editorial splits                      |
| **Pink + mint + black palette**                            | **Ink + billiard red + tungsten gold + cream.** No green, no blue, no pastel, no pink  |
| **Pink felt tables and pink neon as the brand**            | **Red felt** (billiard red), red neon reflections from the venue's own room            |
| Multi-hue gradients and glow blobs                         | Single-hue gradients only; two defined glows (`--glow-red`, `--glow-gold`)             |
| Custom lettering with illegible blobs                      | Legible Unbounded for RU/BE/EN, with Caveat supplying the human hand                   |
| Behance presentation screenshots                           | Production pages with localized copy, real alt text and metadata                       |

The result should read as "this venue at night", not as "that concept in another
colour". If a decision could be made by copying the reference 1:1, it is the
wrong decision for Mell.

## Palette

Raw values live only in `src/styles/tokens.css`. Components consume the semantic
tokens in the second column.

### Ink and cream

| Semantic token | Raw token            | Value     | Role                                     |
| -------------- | -------------------- | --------- | ---------------------------------------- |
| `--bg`         | `--raw-ink-950`      | `#0a090b` | Default page ink                         |
| `--bg-deep`    | `--raw-ink-1000`     | `#050405` | Deepest wells, full-bleed dark bands     |
| `--bg-raised`  | `--raw-ink-900`      | `#110f12` | Raised panels, header/footer rail, cards |
| `--bg-soft`    | `--raw-ink-850`      | `#161317` | Photo backing, hover fills               |
| `--bg-felt`    | `--raw-felt`         | `#1d0d10` | Dark red-felt surface for game sections  |
| `--fg`         | `--raw-cream`        | `#f4ebdd` | Body and heading type on ink             |
| `--fg-strong`  | `--raw-cream-bright` | `#fff8ec` | Highest-emphasis display type            |
| `--fg-dim`     | `--raw-cream-dim`    | `#cdbfad` | Secondary copy, captions                 |
| `--muted`      | `#8f8273`            | `#8f8273` | Meta text, disabled-looking labels       |
| `--paper`      | `--raw-cream`        | `#f4ebdd` | Cream paper surface                      |
| `--paper-fg`   | `--raw-ink-950`      | `#0a090b` | Type on cream paper                      |

### Accents — exactly two

| Semantic token    | Value     | Allowed use                                                            |
| ----------------- | --------- | ---------------------------------------------------------------------- |
| `--accent`        | `#d8232f` | Red felt surfaces, markers, **one primary action per view**, selection |
| `--accent-bright` | `#ff3b3f` | Hover of red actions, small live signals (`--live-dot`)                |
| `--accent-deep`   | `#8f0f1a` | Red text on cream paper (`--paper-accent-text`), pressed states        |
| `--accent-text`   | `#ff6b6f` | Small red text on ink (links, kickers)                                 |
| `--gold`          | `#e9a13b` | Stickers, tape stock, stat marks, focus ring on ink                    |
| `--gold-bright`   | `#f6c46a` | Gold hover, hand annotations on ink                                    |
| `--gold-text`     | `#f2b75c` | Small gold labels (`.kicker`)                                          |
| `--gold-deep`     | `#7a4c0e` | Gold text on cream paper (`--paper-gold-text`)                         |

Red and gold are the only accents. There is no green in the system (not even for
"felt" — the venue's red felt is the brand), no blue, no purple, no third accent,
and no multi-hue gradient. Single-hue gradients built from the tokens above are
allowed and are used for the display wordmark, felt washes and paper.

### Lines, glows and overlays

| Token                        | Use                                                   |
| ---------------------------- | ----------------------------------------------------- |
| `--line`                     | Standard 1px hairline on ink (frames, rules, borders) |
| `--line-strong`              | Frames that must survive against photography          |
| `--line-faint`               | Optional ghost rules, grid marks                      |
| `--line-red`                 | Red-tinted rules and tag borders                      |
| `--line-gold`                | Gold-tinted tag borders                               |
| `--line-felt`                | Hairlines on the felt surface scope                   |
| `--scrim` / `--scrim-strong` | Photo captions/overlays; dialog backdrops             |
| `--glow-red` / `--glow-gold` | The only glow effects in the system                   |

## Contrast (measured)

Ratios use the WCAG 2.x relative-luminance formula, measured on the token hex
values. AA needs **4.5:1** for normal text and **3:1** for large text (≥ 24px
regular or ≥ 18.66px bold) and UI boundaries.

| Foreground                           | Background        | Ratio       | Verdict / rule                                           |
| ------------------------------------ | ----------------- | ----------- | -------------------------------------------------------- |
| `--fg` `#f4ebdd`                     | `--bg`            | **16.82:1** | AA/AAA — body and display on ink                         |
| `--fg-dim` `#cdbfad`                 | `--bg`            | **11.03:1** | AA/AAA — secondary copy, captions                        |
| `--muted` `#8f8273`                  | `--bg`            | **5.31:1**  | AA — meta text only, not body                            |
| `--gold-text` `#f2b75c`              | `--bg`            | **11.07:1** | AA/AAA — kickers, labels                                 |
| `--accent-text` `#ff6b6f`            | `--bg`            | **7.18:1**  | AA — small red links                                     |
| `--fg` on `--bg-raised`              | `#110f12`         | 16.15:1     | AA/AAA                                                   |
| `--fg-dim` on `--bg-raised`          | `#110f12`         | 10.58:1     | AA/AAA                                                   |
| `--muted` on `--bg-raised`           | `#110f12`         | 5.09:1      | AA                                                       |
| `--accent` `#d8232f`                 | `--bg`            | **3.98:1**  | **Large text / surfaces only** — never small text        |
| `--accent-bright` `#ff3b3f`          | `--bg`            | 5.63:1      | OK for large text/hover fills                            |
| `--accent-contrast` `#fff8ec`        | `--accent`        | **4.73:1**  | AA — default red button label                            |
| `--accent-ink` `#0a090b`             | `--accent-bright` | **5.63:1**  | AA — red button hover label (ink on bright red)          |
| `--gold-contrast` `#0a090b`          | `--gold`          | **9.11:1**  | AA/AAA — gold button and sticker labels                  |
| `--gold-contrast` on `--gold-bright` | `#f6c46a`         | 12.69:1     | AA/AAA — gold hover                                      |
| `--paper-fg` `#0a090b`               | `--paper`         | **16.82:1** | AA/AAA — body on cream paper                             |
| `--paper-fg-dim` `#4b4348`           | `--paper`         | **8.10:1**  | AA/AAA — secondary copy on paper                         |
| `--paper-muted` `#6b5f55`            | `--paper`         | **5.24:1**  | AA — meta on paper                                       |
| `--paper-accent-text` `#8f0f1a`      | `--paper`         | **7.90:1**  | AA — red text on paper                                   |
| `--paper-gold-text` `#7a4c0e`        | `--paper`         | **6.20:1**  | AA — gold labels on paper                                |
| `--accent` `#d8232f`                 | `--paper`         | 4.23:1      | Large text/borders only on paper                         |
| `--gold` `#e9a13b`                   | `--paper`         | 1.85:1      | **Forbidden as text on cream** — use `--paper-gold-text` |
| `--gold-text` (focus ring)           | `--bg`            | 11.07:1     | Visible focus indicator on ink                           |
| `--paper-fg` (focus ring)            | `--paper`         | 16.82:1     | Visible focus indicator on paper                         |
| `--fg` (selection)                   | `--accent`        | 4.73:1      | Selection is readable                                    |

Rules that follow from the table:

- **Never use `--accent` or `--gold` for small text on cream paper.** The paper
  scope remaps `--accent-text`/`--gold-text` to the safe deep values, so use the
  semantic tokens and the scope does the right thing.
- The red button's hover is **ink on bright red** (5.63:1). Cream-on-bright-red
  is 3.34:1 and must not be used for its small mono label.
- Small red copy on ink uses `--accent-text`, never `--accent`.
- Do not invent additional alpha values for text colours; use `--muted`,
  `--fg-dim` or the accent tokens.

## Surfaces and section rhythm

Four ink surfaces and one paper surface. Sections **alternate**, and a page gets
**at most one cream paper section** — paper is a collage cutout, not a theme.

| Scope class                            | Paints                                      | When to use                                            |
| -------------------------------------- | ------------------------------------------- | ------------------------------------------------------ |
| `.surface-deep` / `.section--deep`     | `--bg-deep`                                 | Full-bleed photo/CTA bands, footer base                |
| _(default ink)_                        | `--bg`                                      | Most narrative sections                                |
| `.surface-raised` / `.section--raised` | `--bg-raised`                               | Cards, tables, menu list panels                        |
| `.surface-felt` / `.section--felt`     | red felt wash (`--grad-felt` + `--bg-felt`) | Game-heavy sections: billiards, PS5, football          |
| `.surface-paper` / `.section--paper`   | cream paper + inverted tokens               | One editorial cutout per page (menu, manifesto, visit) |

Surface scopes remap the **semantic tokens**, so primitives invert automatically:
`.kicker` turns deep gold, `.lead` turns warm grey, `.btn--primary` keeps its red
but text switches to the safe accent, focus rings turn ink, `.panel` becomes a
light paper card. Never write per-component overrides for paper — use the scope.

Composition rules:

- Never put paper directly against paper; always separate with ink, a photo, or a
  rule.
- The felt scope is a **dark red wash**, not a saturated red fill. Whole-bleed
  red (`--accent`) is reserved for buttons, stickers, small markers and the
  offset photo shadows.
- Grain is a base-layer effect (`.grain`, `body::before`), not a surface.

## Layout and composition

- Grid: `--container` 1440px, `--container-wide` 1680px for full editorial
  spreads, `--container-narrow` 1040px for reading columns; gutter
  `clamp(1.25rem, 3.4vw, 4rem)`.
- Section rhythm: `--section-y` `clamp(4.5rem, 9vw, 9rem)`; `.section--tight`
  for two adjacent sections that belong together.
- Asymmetry: 7/5 or 8/4 splits, not 50/50; offset photo stacks; a display line
  that intentionally runs against the column edge.
- Collage pieces overlap edges but never collide with body copy. Keep 1–2
  overlaps per group.
- Rotations are small and tokenised: `--tilt-left` `-1.5deg`, `--tilt-right`
  `2deg`, `--tilt-left-lg` `-4deg`, `--tilt-right-lg` `3.2deg`.
- Photo frames get **one** offset shadow (red, gold or cream) on the side facing
  away from the content, plus `--shadow-photo`.
- Oversized indices (`01`–`04`) are mono/display numerals placed as a collage
  pin, usually breaking the card's top edge (`top: -1.3rem` conventions in
  sections). These need overflow-visible wrappers — the `Reveal` component does
  not clip non-`clip` variants for exactly this reason.

## Imagery

- **Real venue photography only.** Locally committed WebP from the venue's
  Instagram, documented in `docs/design/image-credits.md` (content owner). No stock photos,
  no AI-generated imagery, no Instagram CDN hotlinks, no third-party embeds.
- **Choose photos without baked-in promo text** for hero/collage slots. The
  venue's Instagram posts often carry Cyrillic captions and prices; those belong
  in a text overlay, not inside the image (they break `/en` and `/be`).
- Treatment is warm-mono or felt-red duotone. Available on `Photo` via
  `tone="mono" | "warm" | "duotone"`, or the `.photo-mono` / `.photo-warm` /
  `.photo-duotone` classes. Reserve full-colour crops for food/gallery detail
  where colour is the subject.
- Frames: `.photo-frame` + `--red` / `--gold` / `--cream` offset shadow, 1px
  `--line-strong` hairline, optional `tilt`, optional `.grain` overlay.
- Captions use Caveat (`.photo-frame__caption`, the `caption` prop on `Photo`) —
  short, localized, human ("Красное сукно и один шар до победы").
- Every photo has localized alt text from the catalogues. Decorative crops are
  `aria-hidden` or alt `""`. The collage in the hero never carries essential
  information that only the image provides.

## Decoration, texture, motion

- Decorative vocabulary: `Starburst` (burst/sparkle/rays), `Tape`, `Sticker`,
  `Note` (handwritten annotation + drawn arrow), `.numeral` indices,
  `.halftone`, `.grain`, `.live-dot`, marquee.
- All decorative SVG is `aria-hidden` and `focusable="false"`.
- Limit: **one starburst + one tape/sticker + one annotation per viewport
  cluster.** If all three appear twice, delete one.
- Motion: scroll reveals (`Reveal`, `up`/`fade`/`rise`/`clip`), slow float
  (`.float`), marquee scroll, short hover nudges on buttons and links. Durations
  `--dur-fast` 180ms, `--dur` 380ms, `--dur-slow` 900ms; easings `--ease-out`,
  `--ease-in-out`, `--ease-spring`.
- `prefers-reduced-motion: reduce` disables floats, marquee animation and reveal
  transitions while keeping all content visible. No scroll-jacking, no parallax,
  no autoplaying video, no motion library.

## Do / Don't

| Do                                                       | Don't                                                     |
| -------------------------------------------------------- | --------------------------------------------------------- |
| Use `--accent` for one primary action per view           | Paint two red buttons side by side                        |
| Keep red and gold as **signals**                         | Use gold for body copy or gold text on cream (1.85:1)     |
| Let one oversized display line carry the view            | Fill the screen with multiple competing display lines     |
| Rotate collage pieces by 1.5–4 degrees                   | Rotate body copy or interactive controls                  |
| Use real venue photos with mono/duotone treatment        | Use stock/AI imagery, or colour photos with baked-in text |
| Write short Caveat annotations in the client's language  | Use Caveat for body copy or long sentences                |
| Alternate ink surfaces, one cream paper section per page | Make cream the global background, or stack paper on paper |
| Put labels in mono uppercase                             | Put paragraphs in uppercase or mono                       |
| Reveal content on scroll with `Reveal`                   | Hide essential content behind animation or JS             |
| Keep focus rings visible on both ink and paper           | Remove outlines or rely on hover-only states              |

## Anti-patterns from the reference

These are explicitly **not** part of Mell's language, even though they appear in
the KIKS study: pink/mint pastel palette, blobby custom lettering, screenshot
mockup collages, heavy drop shadows on type, neon-yellow highlights, oversized
outlined Cyrillic (Unbounded's overlapping contour construction becomes visible
as line noise in long outlined Cyrillic strings — prefer `gradient-text` for long
display lines), and any colour outside ink/cream/red/gold.
