# 0006 — Static multi-page routes with per-locale SEO

Status: accepted
Date: 2026-12-10

## Context

The venue has six distinct offers — the room itself, games, menu, events, gallery and visit information. A single long landing page would bury the practical information and give search engines one thin, hard-to-share page in three languages. The site is static, with no personalisation, so every visitor of a language sees the same content.

## Decision

Publish six routes — `/`, `/play`, `/menu`, `/events`, `/gallery`, `/visit` — under always-prefixed locale paths (`/ru`, `/be`, `/en`). Route segments are language-independent. Each page is a directory under `src/app/[locale]/`, statically generated through `generateStaticParams`; unknown routes fall through to a localized not-found page. Every page exports locale-specific metadata through `pageMetadata()` in `src/lib/seo.ts` — title, description, canonical URL, `hreflang` alternates for all three locales, Open Graph and Twitter cards with a per-locale 1200×630 image at `public/og/{locale}.png`. `src/app/sitemap.ts` lists all 18 URLs with language alternates, `src/app/robots.ts` points to it and `src/app/manifest.ts` describes the app.

## Consequences

- Each offer has its own shareable URL and searchable title; hreflang prevents duplicate-content dilution across languages.
- Navigation is straightforward: the header links to the five inner routes; the footer repeats the full list.
- Adding a page means adding a route directory, a catalogue namespace in all three locales, an entry in `src/lib/site.ts` (`routes`) and a sitemap entry — the checklist is documented in AGENTS.md.
- Static routes cannot carry per-visitor state (nor should they): no geo-detection, no locale cookie, no personalised content.
- Preview deployments on Vercel are automatically `noindex`-agnostic; the canonical host comes from the Vercel production URL via `site.url`, so only the production domain needs search-console registration.

## Alternatives considered

- One long landing page with anchors — simpler, but poor SEO per offer, hard to share a specific page and weaker on slow mobile connections.
- Localized slugs (`/ru/igra`, `/be/gulnia`, `/en/play`) — more discoverable in theory, but triples the route surface and creates redirect/maintenance overhead with little benefit for a local venue.
- Dynamic routes driven by a CMS — no CMS exists and none is wanted; the six routes are fixed.
- `localePrefix: 'as-needed'` — shorter default URLs, but ambiguous canonical paths and cookie-dependent behaviour; always-prefixed is simpler and more explicit.
