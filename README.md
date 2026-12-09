## About

### Description

«Mell» is the trilingual (Russian, Belarusian, English) website of **Mell — lounge bar & billiard club in Volkovysk, Belarus**. It is a fast statically pre-rendered multi-page site that presents the venue as a social experience rather than a sports hall: Russian and American billiards on red felt, PlayStation 5, table football, hookah, kitchen and bar — with table booking by phone or Instagram.

The visual language is a **late-night collage**: near-black billiard-room ink (`#0a090b`), billiard red (`#d8232f`) and tungsten gold (`#e9a13b`) accents, cream paper type (`#f4ebdd`), Unbounded display headlines, Golos Text body copy, Caveat handwritten annotations, JetBrains Mono labels, torn-paper stickers, starburst marks, rotated photo frames and monochrome-warm venue photography from the bar's own Instagram.

![Mell landing page](docs/qa/screenshots/desktop-hero.png)

### Technologies

Development: Visual Studio Code, Artificial intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict)  
Internationalisation: `next-intl` 4 — Russian (`ru`), Belarusian (`be`), English (`en`)  
Styling: hand-written CSS Modules, CSS custom properties, design tokens  
Typography: self-hosted Unbounded, Golos Text, Caveat, JetBrains Mono (`public/fonts`, vendored by `scripts/fetch-fonts.py`)  
Imagery: locally optimized WebP photography from the venue's Instagram (`public/images`)  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom `scripts/check-i18n.mjs` parity script  
Deployment: Vercel (fully static pre-rendering, no runtime dependencies, no cookies, no analytics)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — visual language, typography, collage system, image credits
- [docs/content](docs/content) — translation policy, glossary, source data
- [docs/qa](docs/qa) — verification reports and production screenshots
- [docs/ops](docs/ops) — deployment and operations

## State

### Path

Initially built with DeepSeek Harness and an Agent Team (lead, content, design, frontend, documentation, QA/deployment).

1. Collected the venue's public identity, services and photography from `@cafe_mell_loungebar` via the Composio MCP Instagram tools
2. Verified the address, phone, coordinates and opening hours from public listings and the venue's own posts
3. Defined the "late-night collage" identity — billiard ink, red felt, tungsten gold, cream type, starbursts and stickers — adapted from a billiard-club reference into Mell's own brand
4. Built the trilingual Next.js 16 + `next-intl` 4 App Router site (`ru`, `be`, `en`) with local photography and self-hosted fonts
5. Implemented the six localized routes (home, play, menu, events, gallery, visit) with SEO, hreflang, sitemap, Open Graph and reduced-motion support
6. Documented the architecture, design system, content policy and deployment; verified with `pnpm check` and production builds
7. Launched on Vercel

### Pages

| Route            | Contents                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`      | Home: oversized MELL hero, marquee, manifesto, four experiences, kitchen teaser, gallery strip, events teaser, visit block |
| `/{locale}/play` | Billiards, PlayStation 5, table football and how to book a table                                                          |
| `/{locale}/menu` | Kitchen, bar and hookah — honest category menu with a "full menu in the room" note                                         |
| `/{locale}/events` | Celebration formats, tournaments, game nights and the three-step booking flow                                            |
| `/{locale}/gallery` | Editorial photo gallery of the venue with a lightbox                                                                    |
| `/{locale}/visit` | Address, hours, phone, Instagram, map links and booking CTA                                                               |

### To-dos

- Confirm Tuesday–Wednesday opening hours with the venue (see [docs/content/source-data.md](docs/content/source-data.md))
- Replace the rough gallery selection with the owner's preferred photo set and extend the credits file
- Add a real menu with prices once the venue publishes one
- Consider a custom domain and a Yandex/Maps business-profile link
- Add automated visual regression and Lighthouse checks to CI

## Usage

### Requirements

Node.js 24+, pnpm 11+.

### Install

```bash
pnpm install
```

### Run

```bash
pnpm dev          # http://localhost:3000 → redirects to /ru
```

### Build

```bash
pnpm build        # production build, all three locales pre-rendered
pnpm start        # serve the production build
```

### Check

```bash
pnpm check        # typecheck + lint + locale parity + unit tests
pnpm format       # write Prettier formatting
```

### Regenerate assets

```bash
python3 scripts/fetch-fonts.py              # re-vendor self-hosted webfonts
python3 scripts/fetch-and-optimize-images.py  # rebuild WebP photography from the local Instagram cache
python3 scripts/generate-brand-assets.py    # favicon, app icons and Open Graph images
```

### Visit

Production: production URL is published by Vercel (see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md)).
