# Site structure

Status: implemented (2026-12-10)
Owner: Lead / frontend
Related: [site constants](../../src/lib/site.ts) | [site map](i18n-and-seo.md)

## Problem

A small venue needs a fast, crawlable site that explains what Mell is, what can be played and eaten there, and how to book a table — without a backend, an account system or a booking form.

## Routes

| Route               | Contents                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`         | Home: oversized MELL hero and marquee, manifesto, four experiences, kitchen teaser, gallery strip, events teaser, visit block |
| `/{locale}/play`    | Billiards (Russian pyramid and American pool on red and green cloth), PlayStation 5, table football, table-booking flow       |
| `/{locale}/menu`    | Kitchen, bar and hookah categories with an honest "full menu in the room" note                                                |
| `/{locale}/events`  | Celebration formats, billiards tournaments, game nights and the three-step booking flow                                       |
| `/{locale}/gallery` | Twelve-photo venue gallery with a keyboard-operable lightbox and Instagram CTA                                                |
| `/{locale}/visit`   | Address, opening hours (Tuesday–Wednesday closed), phone, Instagram, map links and booking CTA                                |

The route list is defined once in `src/lib/site.ts` (`routes`) and mirrored by `ROUTES` in `src/content/pages.ts`; `tests/content.test.ts` asserts they agree. The sitemap and the main navigation are generated from the same list.

## Behaviour

1. `src/proxy.ts` runs the `next-intl` middleware with `localePrefix: 'always'`, so every page is served under `/ru`, `/be` or `/en`; `/` redirects to the detected locale, defaulting to `ru`.
2. The header is a shared layout component: brand lockup, desktop navigation to the five inner routes, language switcher, phone number and a `tel:` booking CTA. The active item is marked with `aria-current="page"`.
3. The mobile menu is a client component: a toggle button with `aria-expanded`/`aria-controls`, a panel that is `inert` when closed, Escape to close with focus returned to the toggle, and background scroll lock while open.
4. One `h1` per page: the home hero wordmark and the shared `PageHero` title on inner routes.
5. Every inner page renders the shared `PageHero` (kicker, display title, lead, photo frame with handwritten caption, optional aside) followed by its own section components. `/play`, `/menu` and `/events` place an anchor jump-nav in the hero aside so long pages stay scannable.
6. Unknown routes and unknown locales render the localized not-found page (`notFound.*` messages) with `404` kicker and a link home. The static build pre-generates the three locales through `generateStaticParams`.
7. The footer appears on every page and repeats the navigation, contact channels, opening-hours summary and the studio/photo credits.
8. No route requires client-side JavaScript beyond the header menu, the reveal animations and the gallery lightbox; links, content and metadata are server-rendered.

## Content

- Navigation labels: `nav.*` (`home`, `play`, `menuPage`, `events`, `gallery`, `visit`, `book`).
- Page copy: `home.*`, `play.*`, `menuPage.*`, `eventsPage.*`, `galleryPage.*`, `visitPage.*`.
- Shared labels: `common.*`, `a11y.*`, `notFound.*`, `footer.*`.
- All keys exist in `messages/ru.json`, `be.json` and `en.json` with identical shape.

## Acceptance criteria

- [x] Six routes × three locales are generated statically and return 200 (verified live on 2026-12-10: all 18 URLs `200`, `/` returns `307` to `/ru`).
- [x] `/` redirects to a locale; `/ru` is the default locale.
- [x] The header navigation reaches every route and marks the current page.
- [x] The mobile menu opens and closes by mouse and keyboard, locks background scroll and returns focus to the toggle.
- [x] Each page has exactly one `h1` and localized metadata.
- [x] Unknown routes and locales render the localized 404 page.
- [ ] All routes render correctly at 1440, 1024, 768 and 390 px (checked in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- Dynamic routes, blog posts or an editorial CMS.
- A user account area, favourites or online booking.
- A search page.

## Verification

`pnpm check` (types, lint, catalogue parity, unit tests), `pnpm build` for the static route list, then the browser route matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). `tests/` covers content integrity, i18n parity, metadata, SEO assets and security (no third-party hosts).
