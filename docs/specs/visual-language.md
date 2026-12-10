# Visual language — late-night collage

Status: implemented (2026-12-10)
Owner: designer
Related: [design documentation](../design/visual-language.md) | [ADR 0003](../decisions/0003-late-night-collage-visual-language.md)

## Problem

Mell is one of several billiard venues in a small town. Its website must feel like the room at night — red and green billiard cloth, warm tungsten light, cream paper, collage scraps — and be recognisable at a glance without looking like a stock "night club" template. The identity has to survive being built with hand-written CSS and used across six pages in three languages.

## Design principles

1. **One room, one palette.** Ink black, billiard red and tungsten gold on cream. No green or blue in the UI, no multi-hue gradients; the room's green cloth appears only inside the venue photography.
2. **Collage, not layout.** Rotated photo frames with hairline borders and red offset shadows, torn-paper stickers, starbursts, tape marks, marquee strips and oversized indices compose the page; sections do not sit in a tidy grid.
3. **Loud display, quiet reading.** Unbounded headlines carry the brand; Golos Text body and JetBrains Mono labels stay legible.
4. **The venue is the art.** Real photography from Mell's room, never stock photos or abstract illustrations; photography is treated with the collage rules rather than hidden behind heavy effects.
5. **Restraint in motion.** Slow floats and short reveals only; every animation is optional.

## Palette

Raw values live in `src/styles/tokens.css`; components use semantic tokens only.

| Token                           | Value                    | Use                                                   |
| ------------------------------- | ------------------------ | ----------------------------------------------------- |
| `--bg` / `--raw-ink-950`        | `#0a090b`                | Base billiard-room ink surface                        |
| `--bg-deep` / `--raw-ink-1000`  | `#050405`                | Deepest wells, page background behind collage pieces  |
| `--bg-raised` / `--raw-ink-900` | `#110f12`                | Raised panels and cards                               |
| `--fg` / `--raw-cream`          | `#f4ebdd`                | Cream body and heading type on ink                    |
| `--fg-dim` / `--raw-cream-dim`  | `#cdbfad`                | Secondary copy on ink                                 |
| `--accent` / `--raw-red`        | `#d8232f`                | Red-cloth cue surfaces, markers, one primary action   |
| `--accent-bright`               | `#ff3b3f`                | Hover state of red actions                            |
| `--accent-text`                 | `#ff6b6f`                | Small red text on ink (links, kickers)                |
| `--gold` / `--raw-gold`         | `#e9a13b`                | Tungsten-gold labels, annotations, small signals      |
| `--gold-text`                   | `#f2b75c`                | Small gold labels on ink                              |
| `--bg-felt`                     | `#1d0d10`                | Immersive red-felt game surfaces                      |
| `--paper` / `--paper-fg`        | `#f4ebdd` / `#0a090b`    | Cream paper scope (`.surface-paper`, `.panel--paper`) |
| `--line`                        | `rgb(244 235 221 / 14%)` | Hairline borders, rules                               |
| `--glow-red` / `--glow-gold`    | defined glows            | Only permitted glow effects                           |

Contrast rules: body text and UI labels meet WCAG AA on their surface (cream on ink, ink on cream, cream-bright on red). Gold is a signal colour only at label size — never long body copy. See [docs/design/visual-language.md](../design/visual-language.md) for the full contrast table.

## Typography

| Family         | Role                                   | Notes                                                                                      |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Unbounded      | Display headings and the MELL wordmark | Uppercase, tight tracking, large sizes; utility classes `.display-title`, `--font-display` |
| Golos Text     | Body copy, leads                       | Readable Cyrillic and Belarusian glyphs; `--font-body`                                     |
| Caveat         | Handwritten annotations, captions      | Used sparingly for margin notes and photo captions; `.hand`                                |
| JetBrains Mono | Kickers, labels, data, buttons         | Uppercase, wide tracking; `.mono`, `.kicker`                                               |

Fonts are self-hosted WOFF2 files in `public/fonts` vendored by `scripts/fetch-fonts.py` (SIL Open Font License 1.1). No CDN font requests at runtime. Only the Cyrillic and Latin subsets are preloaded in the locale layout.

## Collage vocabulary

- Rotated photo frames with a 1 px hairline border and a red offset shadow.
- Torn-paper sticker chips (`.sticker`, `.sticker--red`) and small tags (`.tag`).
- Starburst marks (`Starburst`), always `aria-hidden`.
- Marquee strips for short repeating phrases (`.marquee`).
- Oversized mono indices (`01`–`04`) for experiences and steps.
- Grain overlay applied by the base layer, never on top of interactive text.
- Cream paper panels (`.panel--paper` / `.surface-paper`) used as a single inverted surface per page, not as a global theme.
- Shared primitives: `SectionHeading` (kicker + display title + lead/aside), `Reveal` (scroll reveal), `Marquee` (ticker), `Sticker`/`Tape`/`Note` (paper scraps and Caveat annotations) and `Photo` (frame, tone, tilt, caption, grain).

The component-level rules and do/don't list are maintained by the designer in [docs/design/collage-system.md](../design/collage-system.md); section components compose those primitives instead of re-implementing them.

## Imagery

- Real venue photography only, locally committed as optimized WebP in `public/images` (see [ADR 0004](../decisions/0004-local-instagram-photography.md)).
- The treatment is a CSS presentation layer: the shared `Photo` component offers optional `tone` (`mono`/`warm`/`duotone`), `frame` (`ink`/`red`/`gold`/`cream`), `tilt`, handwritten `caption` and `grain`. The committed WebP files are optimized derivatives, not re-edited per usage; the source selection is already warm and muted.
- Every photo has localized alt text from the message catalogues; decorative crops are `aria-hidden`.
- No Instagram CDN hotlinks, no stock photos, no AI-generated imagery.

## Motion

- Slow float on collage pieces, fade/slide reveal on scroll, marquee scroll, short underline draws.
- Durations come from `--dur-fast`, `--dur`, `--dur-slow`; easings from `--ease-out`, `--ease-in-out`, `--ease-spring`.
- `prefers-reduced-motion: reduce` disables all non-essential motion, including reveals, floats and the marquee content animation while keeping content visible.
- No motion library dependency — CSS animations and small client components only. Scroll reveals use the shared `Reveal` wrapper (IntersectionObserver); content stays visible when JavaScript is unavailable and when reduced motion is on.

## Acceptance criteria

- [x] No green or blue hues and no multi-hue gradients appear in UI code or generated brand assets (green appears only in venue photography).
- [x] Components reference semantic tokens; raw hex values exist only in `src/styles/tokens.css` and generated assets.
- [x] All four typefaces load locally with no external font requests.
- [x] Decorative SVG (starbursts, arrows, marks) is `aria-hidden`.
- [ ] Contrast pairs verified in the browser across all routes (see [launch QA report](../qa/2026-12-10-launch.md)).
- [ ] Reduced-motion and layout checks at all breakpoints (see [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- A light theme or user-selectable theme.
- Custom cursor effects, WebGL, canvas rendering.
- Seasonal campaign restyling.

## Verification

Code review against `src/styles/tokens.css` and component CSS Modules, type/lint checks, then the visual QA matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). The full design reference stays in [docs/design](../design).
