# Accessibility

Status: implemented (v2 poster-sheet build, 2026-12-10)
Owner: frontend
Related: [QA report](../qa/2026-12-10-launch.md) | [design visual language](../design/visual-language.md) | [collage system](../design/collage-system.md)

## Problem

The site is used at night, in poor light, on phones, by people who may be older, keyboard-only or using a screen reader. The v2 poster direction (dense bands, overlapping paper frames, rotated stickers, blobby lettering, tickers) must not cost usability, and motion must never be forced.

## Behaviour

1. A skip link (`a11y.skipToContent`) is the first focusable element inside the sheet; it targets `#main`.
2. Semantic landmarks on every page: `<header>`, `<nav>`, `<main id="main">`, `<footer>`; navigation regions are labelled with `a11y.mainNav` / `a11y.footerNav` / `a11y.language`.
3. Exactly one `h1` per page: the home hero `h1` contains the `BlobWordmark` (which exposes `role="img" aria-label="MELL"`), inner routes use their poster-hero headline. Section headings are `h2` (`SectionHeading`) and card titles `h3`; heading levels never skip.
4. All controls are native elements: links for navigation and CTA bars, `<button>` for the menu toggle, real `<table>`/`<th>` for hours and rules; no click-only `<div>`.
5. The mobile menu toggle exposes `aria-expanded` and `aria-controls`; the closed panel is `inert` and `aria-hidden`; opening locks background scroll, moves focus into the panel and traps Tab; Escape closes it and returns focus to the toggle; route/viewport changes close it.
6. The gallery lightbox is a client component: `role="dialog"` semantics, `aria-modal`, labelled by the active caption, previous/next buttons labelled from `a11y.galleryPrev`/`a11y.galleryNext`, close button labelled `a11y.galleryClose`, keyboard arrows and Escape supported, focus moves into the dialog, is trapped and returns to the opening photo on close, background scroll locked.
7. Decorative graphics are hidden from assistive tech: `Starburst`, `Doodles` (`DoodleArrow`, `Scribble`, `Paperclip`, `PrintStar`), `ArrowIcon`, `MellMark` (when the brand name is adjacent), `StageBackdrop`, paper grain/hatch overlays and the sticker/tape visuals. `BlobWordmark` is either labelled (`role="img"`, default `label="MELL"`) or `decorative` when real MELL text is adjacent.
8. Tickers are `aria-hidden` by default (the same words exist as readable copy elsewhere); `ariaHidden={false}` is only used if a ticker carries unique information. The duplicated track is always hidden.
9. Every photograph — including duotone/halftone reprints — has localized alt text from the catalogues (`galleryPage.items`, hero and page captions). Images with no informational value are marked decorative (`alt=""`).
10. Focus is always visible: `:focus-visible` rings come from the band scope (`--focus-color`), so they contrast on paper, ink and red surfaces. Rotation and overlap are decorative only — body copy, labels, buttons and links are never rotated or overlapped.
11. Contrast follows the measured pairs in [docs/design/visual-language.md](../design/visual-language.md): ink on paper 15.64:1, cream on ink 16.82:1, cream on billiard red 4.73:1, ink on bright red 5.63:1. Red bands carry cream type only; gold is never body text on paper. Tables mark closed days with text (`poster.hours.closedLabel`), not colour alone.
12. `prefers-reduced-motion: reduce` disables non-essential animation (tickers, floats, reveals, smooth scrolling) while keeping all content visible; `Reveal` content is visible without JavaScript.
13. Text remains usable at 200% zoom and with system fonts substituted; no horizontal scroll at 390 px. Overlapping decorations may hide below 620 px but never the reading content.
14. Language is declared correctly: `<html lang>` matches the locale, and the locale switcher exposes native language names (`lang` attribute per link).

## Content

- Accessible names: `a11y.*` — `skipToContent`, `mainNav`, `footerNav`, `openMenu`, `closeMenu`, `language`, `gallery`, `galleryOpen`, `galleryClose`, `galleryPrev`, `galleryNext`, `external`, `decorative`.
- Blob wordmark label: `BlobWordmark label` prop (default `MELL`).
- Alt text and captions: `galleryPage.items` (gallery grid, home gallery strip, `/gallery` and `/visit` heroes), `home.hero.caption`, `play.hero.caption`, `menuPage.hero.caption`, `eventsPage.hero.caption`, `visitPage.address.note`, `meta.ogAlt`.
- Closed-day and table labels: `poster.hours.*`, `common.closed`.
- 404 copy: `notFound.*`.

## Acceptance criteria

- [x] Skip link, landmarks, one `h1` per page and labelled nav regions exist in the markup.
- [x] The mobile menu is keyboard-operable (open, navigate, Escape, focus return) and inert when closed.
- [x] Decorative SVG, blob/ticker decoration and stage/grain overlays are hidden from assistive tech.
- [x] All images (including duotone prints) have localized alt text; gallery photos are described.
- [x] Reduced motion is respected in CSS and in client components.
- [x] Focus-visible styles exist for links, buttons and CTA bars on paper, ink and red scopes.
- [x] Poster tables are real tables with `<th>`; closed days are text, not colour-only.
- [ ] Keyboard-only walkthrough of all six routes after the v2 redesign (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).
- [ ] Automated axe/Lighthouse audit with 0 AA violations after the v2 redesign (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- WCAG AAA.
- A user-selectable high-contrast theme.
- Screen-reader testing on real devices beyond automated/manual browser tooling.

## Verification

Manual keyboard walkthrough, browser DOM inspection, axe/Lighthouse run and reduced-motion emulation; results and screenshots live in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
