# Internationalisation and SEO

Status: implemented (v3 "Paper & Ink" build, released 2026-12-14)
Owner: Lead / content
Related: [ADR 0002](../decisions/0002-message-catalogues-as-content.md) | [content policy](content-policy.md)

## Problem

Mell serves local Russian-speaking guests, Belarusian-speaking visitors and travellers. Each audience must find the site in its own language and search engines must see one canonical page per language, never duplicated content.

## Behaviour

1. Locales are `ru` (default), `be` and `en`; the list lives in `src/i18n/routing.ts`.
2. Routing uses the `next-intl` middleware in `src/proxy.ts` with `localePrefix: 'always'` and `localeCookie: false`.
3. The language switcher in the header and mobile panel links to the same path under another locale, preserving the current route; the desktop switcher shows short codes (`RU` / `BE` / `EN`) with native names as titles, the mobile panel shows the native names.
4. `<html lang>` matches the active locale (set in `src/app/[locale]/layout.tsx`).
5. All user-facing copy lives in `messages/{ru,be,en}.json`. Russian is the source catalogue; all three files must have identical shape, array lengths and ICU placeholder names — enforced by `scripts/check-i18n.mjs` through `pnpm check:i18n`.
6. The locale layout emits the default title template, description, keywords, application name, author/creator metadata, icons and Open Graph tags; each page overrides title, description and canonical through `pageMetadata()` in `src/lib/seo.ts`.
7. `pageMetadata()` returns a locale-specific canonical URL and `hreflang` alternates for `ru`, `be`, `en` (`alternates.languages`), plus Open Graph (`og:url`, `og:image`) and Twitter card metadata.
8. Open Graph images are local, 1200×630 PNG files at `public/og/{ru,be,en}.png`, regenerated in the v3 monochrome print language (ink-dominant paper/ink card, blobby wordmark, cut-out monochrome prints, condensed/typewriter type, the single oxblood accent) by `scripts/generate-brand-assets.py` (v3 palette and `public/images/print` sources); `scripts/generate-og.py` is the OG-only alias.
9. `src/app/sitemap.ts` lists all six routes for all three locales (18 URLs) with `lastModified`, change frequency, priority and per-URL language alternates.
10. `src/app/robots.ts` allows crawling and points at the sitemap; `src/app/manifest.ts` provides the web app manifest (`start_url: '/ru'`, ink theme colour).
11. The absolute site URL comes from `NEXT_PUBLIC_SITE_URL` when set, otherwise `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` at build time, otherwise `https://mell-lounge.vercel.app` (`src/lib/site.ts`). Canonical and hreflang URLs therefore point at the production domain with no code change per environment.
12. `timeZone: 'Europe/Minsk'` is fixed in `src/i18n/request.ts` so date formatting never depends on the build machine.
13. The locale layout emits schema.org `BarOrPub` structured data built from `src/lib/site.ts` and `src/content/venue.ts`: name, description, url, telephone, image, postal address, geo coordinates, `sameAs` Instagram and `openingHoursSpecification` (closed days omitted). The JSON is stringified and `<` escaped before inlining; venue facts only, no customer data.
14. The **additive poster copy layer** — `poster.shared`, `poster.<page>`, `poster.booking`, `poster.hours`, `poster.footer` — carries the short printed caps, `: LABEL` annotations, stamp/table labels and small print. It never replaces the long-form keys and keeps identical shape across the three catalogues (enforced by `pnpm check:i18n`). v3 reuses this layer more selectively and **added no new catalogue keys**; keys that the simplified v3 pages stop rendering stay in all three catalogues on purpose.

## Content

- `meta.*` — site name, title, description, keywords, OG alt text.
- `*.meta.title` / `*.meta.description` — per-page metadata for `/play`, `/menu`, `/events`, `galleryPage`, `/visit`.
- `a11y.language`, `a11y.mainNav`, `a11y.footerNav` — accessible names for navigation and the language switcher.
- `localeNames` in `src/i18n/routing.ts` — native and short locale labels (language-independent).
- Structured data reads `site.*` and `hours` (language-independent); its description comes from `meta.description`.
- Poster layer: `poster.shared.*` (eyebrow words, kicker/descriptor lines, labels, CTA bar word, notes), `poster.<page>.*` and the shared `poster.booking.*` / `poster.hours.*` / `poster.footer.*` blocks. v3 renders only the subset its components use.

## Acceptance criteria

- [x] `pnpm check:i18n` passes with identical shape across the three catalogues.
- [x] Every page renders a locale-specific `<title>`, meta description, canonical URL and `hreflang` alternates.
- [x] `<html lang>` matches the route locale.
- [x] The sitemap contains every route × locale and robots.txt references it.
- [x] `/` redirects to a locale; each locale is reachable directly.
- [x] Local business JSON-LD (`BarOrPub`) with address, geo, phone, hours and Instagram is emitted by the shared locale layout for every locale page.
- [x] The additive poster copy layer exists in all three catalogues with identical shape (`pnpm check:i18n`; 430 strings in sync). v3 added no new keys.
- [x] v3 monochrome OG cards for all three locales are 1200×630 PNGs generated from the v3 palette/print assets.
- [x] Live canonical/hreflang host confirmed against production on 2026-12-10 (v2 release): `/ru` serves `<link rel="canonical" href="https://mell-lounge.vercel.app/ru">` and `hreflang` alternates for `ru`/`be`/`en` point at `mell-lounge.vercel.app`; the sitemap lists 18 URLs. The v3 release was verified on production on 2026-12-14 (deployment `dpl_DKCsV1Cbut7BryaFWp69K4cXtqZX`, commit `f9db35b`; 18/18 routes, assets, root redirect and 404). Full QA evidence follows in the launch report.

## Out of scope

- Localized URL slugs (route segments stay language-independent).
- Right-to-left locales.
- Server-side geo-detection or a locale cookie.

## Verification

```bash
pnpm check:i18n                                  # catalogue parity
pnpm build                                       # static route generation
curl -sS https://mell-lounge.vercel.app/ru | grep -o '<link rel="canonical"[^>]*>'
curl -sS https://mell-lounge.vercel.app/ru | grep -o '"@type":"BarOrPub"'
```

Browser-level checks (all routes, all locales) are recorded in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md). The v2 release was verified live on 2026-12-10 (deployment `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3`, commit `cac7e083`): 18/18 URLs `200`, correct `lang` and localized titles, OG cards and duotone assets `200`.
