# Accessibility

Status: implemented (v3 "Paper & Ink" build, 2026-12-14; v2 remains the live release until v3 is verified)
Owner: frontend
Related: [QA report](../qa/2026-12-10-launch.md) | [design visual language](../design/visual-language.md) | [collage system](../design/collage-system.md)

## Problem

The site is used at night, in poor light, on phones, by people who may be older, keyboard-only or using a screen reader. The v3 monochrome print direction (cut-out prints, torn edges, rotations, stamps, typewriter small print, one sparse oxblood accent) must not cost usability, and motion must never be forced.

## Behaviour

1. A skip link (`a11y.skipToContent`) is the first focusable element inside the sheet; it targets `#main`.
2. Semantic landmarks on every page: `<header>`, `<nav>`, `<main id="main">`, `<footer>`; navigation regions are labelled with `a11y.mainNav` / `a11y.footerNav` / `a11y.language`.
3. Exactly one `h1` per page: the home hero `h1` contains the `BlobWordmark` (which exposes `role="img" aria-label="MELL"`) plus the tagline in an `.sr-only` span; inner routes use their page-hero headline. Section headings are `h2` (`SectionHeading`) and card titles `h3`; heading levels never skip.
4. All controls are native elements: links for navigation and CTA bars, `<button>` for the menu toggle, real `<table>`/`<th>` for hours and rules; no click-only `<div>`.
5. The mobile menu toggle exposes `aria-expanded` and `aria-controls`; the closed panel is `inert` and `aria-hidden`; opening locks background scroll, moves focus into the panel and traps Tab; Escape closes it and returns focus to the toggle; route/viewport changes close it.
6. The gallery lightbox is a client component: `role="dialog"` semantics, `aria-modal`, labelled by the active caption, previous/next buttons labelled from `a11y.galleryPrev`/`a11y.galleryNext`, close button labelled `a11y.galleryClose`, keyboard arrows and Escape supported, focus moves into the dialog, is trapped and returns to the opening photo on close, background scroll locked.
7. Decorative graphics are hidden from assistive tech: the rough `Starburst`, `Doodles` (`DoodleArrow`, `Scribble`, `Paperclip`, `PrintStar`), `ArrowIcon`, `MellMark` (when the brand name is adjacent), `StageBackdrop`, paper grain/xerox/halftone overlays, torn-paper edges and crop marks. `BlobWordmark` is either labelled (`role="img"`, default `label="MELL"`) or `decorative` when real MELL text is adjacent. Stamps, labels and CTA bars are real text, not images.
8. Every photograph — including the monochrome `ink`/`halftone` print reprints — has localized alt text from the catalogues (`galleryPage.items`, hero and page captions). Images with no informational value are marked decorative (`alt=""`).
9. Focus is always visible: `:focus-visible` rings come from the surface scope (ink on paper, paper/gold-text-derived on ink and oxblood), so they contrast on every surface. Rotation, torn edges, cut-out borders and overlaps are decorative only — body copy, labels, buttons and links are never rotated or overlapped.
10. Contrast follows the measured pairs in [docs/design/visual-language.md](../design/visual-language.md): ink on paper 14.23:1, ink-soft 9.04:1, ink-mid 5.80:1, paper on ink 14.23:1, oxblood on paper 5.66:1, paper on oxblood 6.20:1. `--muted` #8b8172 on paper is 2.94:1 and may only be used decoratively or for large text, never for small copy. Tables mark closed days with text (`poster.hours.closedLabel`), not colour alone.
11. `prefers-reduced-motion: reduce` disables non-essential animation (reveals, floats, hover transitions) while keeping all content visible; `Reveal` content is visible without JavaScript.
12. Text remains usable at 200% zoom and with system fonts substituted; no horizontal scroll at 390 px. Torn/rotated decoration may hide below 620 px but never the reading content, and the element budgets never justify removing an accessibility feature.
13. Language is declared correctly: `<html lang>` matches the locale, and the locale switcher exposes native language names (`lang` attribute per link).

## Content

- Accessible names: `a11y.*` — `skipToContent`, `mainNav`, `footerNav`, `openMenu`, `closeMenu`, `language`, `gallery`, `galleryOpen`, `galleryClose`, `galleryPrev`, `galleryNext`, `external`, `decorative`.
- Blob wordmark label: `BlobWordmark label` prop (default `MELL`).
- Alt text and captions: `galleryPage.items` (gallery grid, home gallery strip, `/gallery` and `/visit` heroes), `home.hero.caption`, `play.hero.caption`, `menuPage.hero.caption`, `eventsPage.hero.caption`, `visitPage.address.note`, `meta.ogAlt`.
- Stamp/typewriter text: localized catalogue strings only.
- Closed-day and table labels: `poster.hours.*`, `common.closed`.
- 404 copy: `notFound.*`.

## Acceptance criteria

- [x] Skip link, landmarks, one `h1` per page and labelled nav regions exist in the markup.
- [x] The mobile menu is keyboard-operable (open, navigate, Escape, focus return) and inert when closed.
- [x] Decorative SVG, blob/ticker decoration, stage/grain/tex overlays and crop marks are hidden from assistive tech; stamps and typewriter labels are real text.
- [x] All images (including monochrome print reprints) have localized alt text; gallery photos are described.
- [x] Reduced motion is respected in CSS and in client components.
- [x] Focus-visible styles exist for links, buttons and CTA bars on paper and ink surfaces.
- [x] Poster tables are real tables with `<th>`; closed days are text, not colour-only.
- [x] The monochrome contrast pairs are measured and documented; `--muted` is restricted to decorative/large text.
- [ ] Keyboard-only walkthrough of all six routes after the v3 reduction (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).
- [ ] Automated axe/Lighthouse audit with 0 AA violations after the v3 reduction (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- WCAG AAA.
- A user-selectable high-contrast theme.
- Screen-reader testing on real devices beyond automated/manual browser tooling.

## Verification

Manual keyboard walkthrough, browser DOM inspection, axe/Lighthouse run and reduced-motion emulation; results and screenshots live in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
