# Accessibility

Status: implemented (2026-12-10)
Owner: frontend
Related: [QA report](../qa/2026-12-10-launch.md) | [design documentation](../design/visual-language.md)

## Problem

The site is used at night, in poor light, on phones, by people who may be older, keyboard-only or using a screen reader. The collage direction (rotated frames, overlapping stickers, marquees) must not cost usability, and motion must never be forced.

## Behaviour

1. A skip link (`a11y.skipToContent`) is the first focusable element; it targets `#main`.
2. Semantic landmarks on every page: `<header>`, `<nav>`, `<main id="main">`, `<footer>`; navigation regions are labelled with `a11y.mainNav` / `a11y.footerNav` / `a11y.language`.
3. Exactly one `h1` per page (home wordmark; `PageHero` title on inner routes), followed by `h2` section headings and `h3` card headings.
4. All controls are native elements: links for navigation and CTAs, `<button>` for the menu toggle, no click-only `<div>`.
5. The mobile menu toggle exposes `aria-expanded` and `aria-controls`; the closed panel is `inert` and `aria-hidden`; Escape closes it and returns focus to the toggle; background scroll is locked while open.
6. The gallery lightbox is a client component: `role="dialog"` semantics, `aria-modal`, labelled by the active caption, previous/next buttons labelled from `a11y.galleryPrev`/`a11y.galleryNext`, close button labelled `a11y.galleryClose`, keyboard arrows and Escape supported, focus moves into the dialog and returns to the opening photo on close, background scroll locked.
7. Decorative graphics are hidden from assistive tech: `Starburst`, `ArrowIcon`, `MellMark` (when the brand name is adjacent), marquee content (`aria-hidden` plus duplicated track) and any ornamental rules/tape marks.
8. Every photograph has meaningful localized alt text from the catalogues (`galleryPage.items`, hero and page captions). An image with no informational value is marked decorative.
9. Focus is always visible: `:focus-visible` styles use the accent/gold tokens and are never removed. The skip link becomes visible on focus.
10. Contrast: body and label text meet WCAG 2.1 AA (4.5:1 normal text, 3:1 large text/UI boundaries) on ink and cream surfaces. The accent red is used for large text, marks and buttons with cream-bright text; gold is a signal colour only.
11. `prefers-reduced-motion: reduce` disables non-essential animation (reveals, floats, marquees, smooth scrolling) while keeping all content visible.
12. Text remains usable at 200% zoom and when system fonts substitute; no horizontal scroll at 390 px.
13. Language is declared correctly: `<html lang>` matches the locale, and the locale switcher exposes native language names.

## Content

- Accessible names: `a11y.*` — `skipToContent`, `mainNav`, `footerNav`, `openMenu`, `closeMenu`, `language`, `gallery`, `galleryOpen`, `galleryClose`, `galleryPrev`, `galleryNext`, `external`, `decorative`.
- Alt text and captions: `galleryPage.items`, `home.hero.caption`, page `hero.caption` keys, `meta.ogAlt`.
- 404 copy: `notFound.*`.

## Acceptance criteria

- [x] Skip link, landmarks, one `h1` per page and labelled nav regions exist in the markup.
- [x] The mobile menu is keyboard-operable (open, navigate, Escape, focus return) and inert when closed.
- [x] Decorative SVG and marquee content are hidden from assistive tech.
- [x] All images have localized alt text; gallery photos are described.
- [x] Reduced motion is respected in CSS and in client components.
- [x] Focus-visible styles exist for links, buttons and form-free controls.
- [ ] Keyboard-only walkthrough of all six routes (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).
- [ ] Automated axe/Lighthouse audit with 0 AA violations (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- WCAG AAA.
- A user-selectable high-contrast theme.
- Screen-reader testing on real devices beyond automated/manual browser tooling.

## Verification

Manual keyboard walkthrough, browser DOM inspection, axe/Lighthouse run and reduced-motion emulation; results and screenshots live in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
