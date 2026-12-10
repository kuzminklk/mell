## About

### Description

«Mell» is the trilingual (Russian, Belarusian, English) website of **Mell — lounge bar & billiard club in Volkovysk, Belarus** (ул. Зенитчиков, 19Б). It is a fast, statically pre-rendered multi-page site that presents the venue as a social experience rather than a sports hall: Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen and bar — with table booking by phone or Instagram.

The visual language is a **late-night collage**: near-black billiard-room ink (`#0a090b`), billiard-red (`#d8232f`) and tungsten-gold (`#e9a13b`) accents, cream paper type (`#f4ebdd`), oversized Unbounded display headlines, Golos Text body copy, Caveat handwritten annotations, JetBrains Mono labels, torn-paper stickers, starburst marks, ticker marquees, rotated photo frames and warm venue photography from the bar's own Instagram. It is adapted from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) and deliberately not cloned — see [ADR 0003](docs/decisions/0003-late-night-collage-visual-language.md).

![Mell landing page](docs/qa/screenshots/desktop-hero.png)

### Technologies

Development: Visual Studio Code, artificial-intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict), Turbopack  
Internationalisation: `next-intl` 4 — Russian (`ru`), Belarusian (`be`), English (`en`), default `ru`  
Styling: hand-written CSS Modules, CSS custom properties, design tokens  
Typography: self-hosted Unbounded, Golos Text, Caveat and JetBrains Mono (`public/fonts`, vendored by `scripts/fetch-fonts.py`)  
Imagery: locally optimized WebP venue photography from the venue's Instagram (`public/images`)  
Brand assets: generated favicon, app icons and per-locale Open Graph cards (`public/og`)  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom `scripts/check-i18n.mjs` parity script  
Deployment: Vercel (fully static pre-rendering, no runtime dependencies, no cookies, no analytics)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — visual language, typography, collage system, image credits
- [docs/content](docs/content) — source data, translation policy and glossary
- [docs/qa](docs/qa) — verification report and production screenshots
- [docs/ops](docs/ops) — GitHub and Vercel deployment runbook

## State

### Path

Initially built with DeepSeek Harness (`DeepSeek V4.1 Flash (Max, Orchestrator)`) and an Agent Team (lead, content, design, frontend home, frontend pages, documentation, QA/release).

1. Collected the venue's public identity, services and photography from `@cafe_mell_loungebar`
2. Verified the address, phone, coordinates, services and opening hours — including the confirmed Tuesday–Wednesday closure — from the venue's own Instagram and independent listings; recorded every source and the remaining owner questions in [docs/content/source-data.md](docs/content/source-data.md)
3. Defined the "late-night collage" identity — billiard ink, billiard red, tungsten gold, cream type, starbursts, stickers and marquees — adapted from a billiard-club concept reference into Mell's own brand
4. Built the trilingual Next.js 16 + `next-intl` 4 App Router site (`ru`, `be`, `en`) with local photography and self-hosted fonts
5. Implemented the six localized routes (home, play, menu, events, gallery, visit) with SEO, hreflang, sitemap, Open Graph, responsive collage layouts and reduced-motion support
6. Documented the architecture, design system, content policy and deployment; verified with `pnpm check` and production builds
7. Launched on Vercel (project `mell-lounge`, team `kuzminklk-projects`)

### Pages

| Route               | Contents                                                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`         | Home: oversized MELL hero and marquee, manifesto, four experiences (billiards, PS5, table football, hookah & bar), kitchen teaser, gallery strip, events teaser, visit block |
| `/{locale}/play`    | Billiards (Russian pyramid and American pool on red and green cloth), PlayStation 5, table football and the three-step table-booking flow                                    |
| `/{locale}/menu`    | Kitchen, bar and hookah categories with an honest "the full menu and prices are in the room" note                                                                            |
| `/{locale}/events`  | Celebration formats, billiards tournaments, game nights and the three-step booking flow                                                                                      |
| `/{locale}/gallery` | Editorial twelve-photo gallery of the venue with a keyboard-operable lightbox and Instagram CTA                                                                              |
| `/{locale}/visit`   | Address, opening-hours table (Tuesday–Wednesday closed), phone, Instagram, Google/Yandex/OSM map links and booking CTA                                                       |

### To-dos

- Replace the curated gallery selection with the owner's preferred photo set; the 2022 archive frames are the first to replace, and the credits file must be kept in sync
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
python3 scripts/fetch-fonts.py                # re-vendor self-hosted webfonts
python3 scripts/fetch-and-optimize-images.py  # rebuild WebP photography from the local Instagram cache
python3 scripts/generate-brand-assets.py      # favicon, app icons and Open Graph images
python3 scripts/generate-og.py                # per-locale Open Graph cards only (alias)
```

### Visit

Production: [https://mell-lounge.vercel.app](https://mell-lounge.vercel.app)

The site is deployed on Vercel (project `mell-lounge`, team `kuzminklk-projects`) and the GitHub repository is connected: every push to `main` triggers a production deployment. See [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md).

### Clone

```bash
git clone https://github.com/kuzminklk/mell
```

## Structure

```text
messages/            ru.json (source), be.json, en.json — every user-facing string
public/
  brand/             generated brand mark source (Mell ball mark)
  fonts/             self-hosted Unbounded, Golos Text, Caveat, JetBrains Mono WOFF2
  images/            optimized venue WebP photography
  og/                per-locale Open Graph cards (1200×630)
scripts/             i18n parity check, font/photo/brand/OG generators, headless-browser QA audit
src/app/[locale]/    locale layout; home, play, menu, events, gallery, visit and the localized 404
src/app/             sitemap, robots and web app manifest route handlers
src/components/
  brand/             MellMark, MellWordmark, Starburst, Sticker, Tape and Note primitives
  layout/            header, footer and shared page hero
  sections/          home and inner-page sections, one component + CSS Module each
  ui/                Photo, ArrowIcon, SectionHeading, Marquee and Reveal primitives
src/content/         language-independent data: photography manifest, venue facts, page data
src/i18n/            routing, request config and navigation helpers
src/lib/             site constants and SEO helpers
src/styles/          fonts, design tokens, base layer and shared component primitives
tests/               Vitest content, i18n, metadata, SEO-asset and security tests
docs/                specs, decisions, design, content, ops and qa
```

## Content & language policy

User-facing content is Russian, Belarusian and English; code, comments, commits and all documentation are English. Russian is the source catalogue and the basis for the Belarusian and English adaptations. Venue facts (address, phone, coordinates, hours) live in `src/content/venue.ts` and `src/lib/site.ts`; their sources are recorded in [docs/content/source-data.md](docs/content/source-data.md) and the writing rules in [docs/specs/content-policy.md](docs/specs/content-policy.md). The published schedule — Monday and Thursday–Sunday, with Tuesday and Wednesday closed — is encoded once in `src/content/venue.ts` and shown honestly in the visit table and the local-business structured data. There are no prices, dated events, forms or cookies anywhere on the site: booking happens by phone or Instagram.

## Credits

Design direction inspired by the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) — a social-first billiard-club concept with a collage layout, oversized blobby type, stickers, starbursts and duotone photography. Mell adapted that grammar to its own red/gold brand; the palette, typography, copy and imagery are its own. Photography: the venue's public Instagram, [@cafe_mell_loungebar](https://www.instagram.com/cafe_mell_loungebar), credits in [docs/design/image-credits.md](docs/design/image-credits.md). Typefaces: Unbounded, Golos Text, Caveat and JetBrains Mono, licensed under the SIL Open Font License 1.1 and self-hosted. Site by [Digital Belarus](https://digital-belarus.vercel.app) — Daniel Kuzmin.

## License

MIT — see [LICENSE](LICENSE).
