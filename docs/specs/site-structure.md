# Site structure

Status: implemented (v2 poster-sheet build, 2026-12-10)
Owner: Lead / frontend
Related: [site constants](../../src/lib/site.ts) | [site map](i18n-and-seo.md) | [visual language](visual-language.md)

## Problem

A small venue needs a fast, crawlable site that explains what Mell is, what can be played and eaten there, and how to book a table — without a backend, an account system or a booking form. v2 also has to present the venue as a printed poster sheet rather than a generic landing page.

## Routes

| Route               | Contents                                                                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`         | Home: poster hero (blobby MELL wordmark, duotone collage, giant facts, booking bar), ticker, manifesto, four experiences, booking band, menu teaser, gallery strip, events teaser, visit block |
| `/{locale}/play`    | Poster hero, billiards band with rules table, PlayStation 5 band, table-football red band, booking band with numbered steps and the primary CTA                                                |
| `/{locale}/menu`    | Poster hero with the honest price annotation, kitchen board, bar board, hookah red band, honest menu note                                                                                      |
| `/{locale}/events`  | Poster hero with occasion stickers, celebration formats, three-step contact flow on the red band                                                                                               |
| `/{locale}/gallery` | Poster hero with a duotone contact strip, twelve-photo contact sheet with a keyboard-operable lightbox, Instagram CTA                                                                          |
| `/{locale}/visit`   | Poster hero with giant address/phone/hours facts, hours poster table (Tuesday–Wednesday closed), printed map card and links, booking CTA                                                       |

The route list is defined once in `src/lib/site.ts` (`routes`) and mirrored by `ROUTES` in `src/content/pages.ts`; `tests/content.test.ts` asserts they agree. The sitemap and the main navigation are generated from the same list.

## Behaviour

1. `src/proxy.ts` runs the `next-intl` middleware with `localePrefix: 'always'`, so every page is served under `/ru`, `/be` or `/en`; `/` redirects to the detected locale, defaulting to `ru`.
2. The locale layout wraps the whole site in the poster shell: `.stage` → `StageBackdrop` (fixed, decorative duotone venue photo) → `.sheet` (the warm paper sheet) containing the skip link, `Header`, `main#main` and `Footer`; the same layout emits the `BarOrPub` JSON-LD (see [i18n-and-seo](i18n-and-seo.md)).
3. The header is a printed masthead: small Unbounded `MellWordmark`/`MellMark` lockup, numbered tiny-caps navigation to the five inner routes, locale switcher, phone and a black `CtaBar` booking action. The active item is marked with `aria-current="page"`.
4. The mobile menu is a client component: a toggle with `aria-expanded`/`aria-controls`; the closed panel is `inert` and `aria-hidden`; opening locks background scroll, moves focus into the panel and traps Tab; Escape closes it and returns focus to the toggle; navigation and viewport changes close it.
5. One `h1` per page: the home hero wraps the `BlobWordmark` in the `h1` (the wordmark carries a text accessible name); each inner route opens with its own poster hero (`PlayHero`, `MenuHero`, `EventsHero`, `GalleryHero`, `VisitHero`) whose headline is the `h1`.
6. Each route composes its own poster bands (paper/ink/red) from the shared primitives; the home page also interleaves `Ticker` strips between bands. Elements cross band boundaries with the `.pull-up`/`.pull-down` utilities.
7. Unknown routes under a locale are caught by `src/app/[locale]/[...rest]/page.tsx`, which calls `notFound()`: the response is HTTP 404 and, after hydration, the **localized** not-found page renders inside the site shell (`<html lang>`, header, footer, `notFound.*` copy). On Next.js 16.4.6 the raw server HTML for this case is still Next's error shell before hydration — an accepted upstream limitation documented in the QA report and runbook troubleshooting (follow-up: Next 16.5 `global-not-found.js`). Unknown locales still fall through the layout's `notFound()`.
8. The footer is an ink band: closing ticker, giant closing line, four small-print columns (navigation, contact, address/hours, map/locale) and a giant cropped cream `BlobWordmark` at the sheet edge.
9. Client JavaScript is limited to the header/mobile menu, the `Reveal` scroll-reveal wrapper and the gallery lightbox; bands, tables, tickers (CSS animation) and metadata are server-rendered.
10. The static build pre-generates the three locales through `generateStaticParams`; the sitemap lists the six routes × three locales.

## Content

- Navigation labels: `nav.*` (`home`, `play`, `menuPage`, `events`, `gallery`, `visit`, `book`).
- Page copy: `home.*`, `play.*`, `menuPage.*`, `eventsPage.*`, `galleryPage.*`, `visitPage.*`.
- Poster copy layer: `poster.*` (`shared`, `home`, `play`, `menu`, `events`, `gallery`, `visit`, `footer`, `booking`, `hours`) — short printed caps, annotations, stickers, tickers, table labels and small print.
- Shared labels: `common.*`, `a11y.*`, `notFound.*`, `footer.*`.
- All keys exist in `messages/ru.json`, `be.json` and `en.json` with identical shape.

## Acceptance criteria

- [x] Six routes × three locales are generated statically and return 200 (verified live on 2026-12-10 for both the v1 and v2 releases: all 18 URLs `200`, `/` returns `307` to `/ru`).
- [x] `/` redirects to a locale; `/ru` is the default locale.
- [x] The header masthead navigation reaches every route and marks the current page.
- [x] The mobile menu opens and closes by mouse and keyboard, traps focus, locks background scroll and returns focus to the toggle.
- [x] Each page has exactly one `h1` and localized metadata.
- [x] Unknown routes render the localized 404 page inside the site shell (catch-all route + `not-found.tsx`).
- [ ] All routes render correctly at 1440, 1024, 768 and 390 px after the v2 redesign (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- Dynamic routes, blog posts or an editorial CMS.
- A user account area, favourites or online booking.
- A search page.

## Verification

`pnpm check` (types, lint, catalogue parity, unit tests), `pnpm build` for the static route list, then the browser route matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). `tests/` covers content integrity, i18n parity, metadata, SEO assets, security (no third-party hosts) and the v2 poster-sheet invariants (design system tokens/assets).
