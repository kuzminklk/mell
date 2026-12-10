# 0001 — Next.js 16 App Router with static rendering and next-intl

Status: accepted
Date: 2026-12-10

## Context

The site is a content-led, image-heavy venue brochure in three languages with a handful of small interactive islands (mobile menu, scroll reveals, gallery lightbox). It must load quickly on mobile networks in a small Belarusian town, be crawlable, deploy with no infrastructure and be maintainable by a small studio that also builds the neighbouring projects.

## Decision

Use Next.js 16 (App Router), React 19 and strict TypeScript. All routes are statically pre-rendered through `generateStaticParams` for the three locales; interactive pieces are isolated client components while pages, sections and metadata are server components. Locale routing, message loading, navigation helpers and alternative links come from next-intl 4 (`src/proxy.ts`, `src/i18n/*`). Deploy to Vercel as static/ISR output.

## Consequences

- Fast, cacheable HTML with no database, no server runtime and no cold starts.
- First-class SEO control: per-locale metadata, canonical URLs, `hreflang`, sitemap, robots and Open Graph images.
- next-intl supplies the routing model (`localePrefix: 'always'`), typed message catalogues and link helpers that preserve the locale.
- Next.js is a large dependency; upgrades must be deliberate and the framework kept current (16.4.x, Node 24).
- Server/client boundaries need discipline: copy and venue data stay in server components unless a client island needs them.
- No longer a single-page site: every new route is a directory under `src/app/[locale]/` and must be added to the shared route list.

## Alternatives considered

- Astro — excellent for static content, but the team wanted React components and next-intl's routing/metadata model.
- Vite + React Router + prerender — more glue to maintain for i18n, metadata and static export.
- A no-build static site — the collage components, three catalogues and metadata handling would become repetitive and error-prone.

Related: [ADR 0002](0002-message-catalogues-as-content.md), [ADR 0006](0006-static-multi-page-routes-and-seo.md).
