# Site structure

Status: implemented (v3 "Paper & Ink" build, 2026-12-14; v2 remains the live release until v3 is verified)
Owner: Lead / frontend
Related: [site constants](../../src/lib/site.ts) | [site map](i18n-and-seo.md) | [visual language](visual-language.md)

## Problem

A small venue needs a fast, crawlable site that explains what Mell is, what can be played and eaten there, and how to book a table — without a backend, an account system or a booking form. v3 also has to present the venue as a restrained, monochrome paper-collage print sheet rather than a dense poster page.

## Routes

| Route               | Contents                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`         | Home: type-only print cover (eyebrow words, two-line descriptor with one outlined line, giant blob wordmark, four label+leader pairs, black CTA bar — no photo), Manifesto (ink intro band with a cut-out collage), Experiences (numbered print list), MenuTeaser (dish list, one mono food print, CTA), GalleryStrip (three cut-out prints, index labels), VisitBlock (address/phone/hours) |
| `/{locale}/play`    | Paper hero with two mono prints, one calm billiards band (facts, PS5 and table-football notes, rules table) and the closing booking CTA band                                                                                                                                                                                                                                                 |
| `/{locale}/menu`    | Paper hero with two prints, one printed menu band (kitchen, bar and hookah rows) and the closing note/CTA band with the honest "full menu and prices in the room" note                                                                                                                                                                                                                       |
| `/{locale}/events`  | Paper hero, one celebration-formats band and the closing three-step contact band with the CTA                                                                                                                                                                                                                                                                                                |
| `/{locale}/gallery` | Paper hero, the twelve-photo contact sheet with a keyboard-operable lightbox and the closing Instagram CTA band                                                                                                                                                                                                                                                                              |
| `/{locale}/visit`   | Paper hero, one practical ink band (address/phone facts, printed hours table with Tuesday–Wednesday closed, map links and a small map print) and the closing booking CTA band                                                                                                                                                                                                                |

The route list is defined once in `src/lib/site.ts` (`routes`) and mirrored by `ROUTES` in `src/content/pages.ts`; `tests/content.test.ts` asserts they agree. The sitemap and the main navigation are generated from the same list.

## Behaviour

1. `src/proxy.ts` runs the `next-intl` middleware with `localePrefix: 'always'`, so every page is served under `/ru`, `/be` or `/en`; `/` redirects to the detected locale, defaulting to `ru`.
2. The locale layout wraps the whole site in the print shell: `.stage` → `StageBackdrop` (fixed, decorative monochrome halftone venue print) → `.sheet` (aged paper) containing the skip link, `Header`, `main#main` and `Footer`; the same layout emits the `BarOrPub` JSON-LD (see [i18n-and-seo](i18n-and-seo.md)).
3. The header is a quiet print masthead: small `MellWordmark`/`MellMark` lockup, plain small-caps navigation to the five inner routes, locale switcher and one compact booking CTA. The active item is marked with `aria-current="page"`; the layout is mobile-first at 1024 px and below.
4. The mobile menu is a client component: a toggle with `aria-expanded`/`aria-controls`; the closed panel is `inert` and `aria-hidden`; opening locks background scroll, moves focus into the panel and traps Tab; Escape closes it and returns focus to the toggle; navigation and viewport changes close it.
5. One `h1` per page: the home hero contains the `BlobWordmark` with a text accessible name and the tagline in an `.sr-only` span; each inner route opens with its page hero (`PlayHero`, `MenuHero`, `EventsHero`, `GalleryHero`, `VisitHero`) whose headline is the `h1`.
6. Home is deliberately hero + **five** bands (Manifesto, Experiences, MenuTeaser, GalleryStrip, VisitBlock); the v2 booking-steps band, events teaser and ticker strips are gone. Each inner page is a hero + one content band + one closing CTA band (events uses a formats band + the closing contact band; gallery uses the photo grid + closing CTA).
7. Print elements cross band boundaries only where the composition calls for it (cut-out prints, stamps, torn strips); the element budgets are in the [visual language spec](visual-language.md).
8. Unknown routes under a locale are caught by `src/app/[locale]/[...rest]/page.tsx`, which calls `notFound()`: the response is HTTP 404 and, after hydration, the **localized** not-found page renders inside the site shell. On Next.js 16.4.6 the raw server HTML for this case is still Next's error shell before hydration — an accepted upstream limitation documented in the QA report and runbook troubleshooting (follow-up: Next 16.5 `global-not-found.js`). Unknown locales still fall through the layout's `notFound()`.
9. The footer is a compact ink colophon: navigation, contact, hours and links as four typewriter small-print columns, the photo/studio credits and a cropped `BlobWordmark` at the sheet edge.
10. Client JavaScript is limited to the header/mobile menu, the `Reveal` scroll-reveal wrapper and the gallery lightbox; heroes, bands, tables and metadata are server-rendered and the tickers are not used.
11. The static build pre-generates the three locales through `generateStaticParams`; the sitemap lists the six routes × three locales.

## Content

- Navigation labels: `nav.*` (`home`, `play`, `menuPage`, `events`, `gallery`, `visit`, `book`).
- Page copy: `home.*`, `play.*`, `menuPage.*`, `eventsPage.*`, `galleryPage.*`, `visitPage.*`.
- Poster copy layer: `poster.*` (`shared`, `home`, `play`, `menu`, `events`, `gallery`, `visit`, `footer`, `booking`, `hours`) — short printed caps, eyebrow words, labels, stamps and small print. v3 reuses this layer more selectively and **added no new keys**; keys the simplified pages no longer render stay in the catalogues.
- Shared labels: `common.*`, `a11y.*`, `notFound.*`, `footer.*`.
- All keys exist in `messages/ru.json`, `be.json` and `en.json` with identical shape.

## Acceptance criteria

- [x] Six routes × three locales are generated statically and return 200 for the shipped structure (route matrix re-verified by QA for v3).
- [x] `/` redirects to a locale; `/ru` is the default locale.
- [x] The header masthead navigation reaches every route and marks the current page.
- [x] The mobile menu opens and closes by mouse and keyboard, traps focus, locks background scroll and returns focus to the toggle.
- [x] Each page has exactly one `h1` and localized metadata.
- [x] Home ships as hero + five bands (type-only hero, no ticker, no booking-steps band); each inner page ships as a hero + one content band + one closing CTA band.
- [x] Unknown routes render the localized 404 page inside the site shell (catch-all route + `not-found.tsx`).
- [ ] All routes render correctly at 1440, 1024, 768 and 390 px after the v3 reduction (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- Dynamic routes, blog posts or an editorial CMS.
- A user account area, favourites or online booking.
- A search page.

## Verification

`pnpm check` (types, lint, catalogue parity, unit tests), `pnpm build` for the static route list, then the browser route matrix in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). `tests/` covers content integrity, i18n parity, metadata, SEO assets, security (no third-party hosts) and design-system invariants.
