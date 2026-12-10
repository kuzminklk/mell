## About

### Description

«Mell» is the trilingual (Russian, Belarusian, English) website of **Mell — lounge bar & billiard club in Volkovysk, Belarus** (ул. Зенитчиков, 19Б). It is a fast, statically pre-rendered multi-page site that presents the venue as a social experience rather than a sports hall: Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen and bar — with table booking by phone or Instagram.

Since the v2 art-direction pass the site is a **printed poster sheet pinned over the dark billiard room**: a warm paper sheet with grain and a hard shadow floats over a fixed, dim duotone venue backdrop, and its sections are hard-edged print bands of paper, ink and billiard red. A hand-built blobby `MELL` wordmark, condensed Oswald poster headlines with outline and misregistration copies, mono `: LABEL` annotations, stickers, starbursts and doodle arrows, poster tables, ticker strips and small-print columns cover the sheet, while the venue photography is reprinted as generated red/cream/halftone duotones in taped paper frames. The palette is Mell's own — warm paper, near-black ink, billiard red as the energetic accent and tungsten gold as a micro accent — adapted from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) but deliberately not cloned (see [ADR 0007](docs/decisions/0007-poster-sheet-redesign-v2.md) and [docs/design/reference-analysis.md](docs/design/reference-analysis.md)).

![Mell landing page](docs/qa/screenshots/desktop-hero.png)

### Technologies

Development: Visual Studio Code, artificial-intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict), Turbopack  
Internationalisation: `next-intl` 4 — Russian (`ru`), Belarusian (`be`), English (`en`), default `ru`  
Styling: hand-written CSS Modules, CSS custom properties, design tokens  
Design system: v2 printed-poster-sheet language — paper/ink/red print bands, blobby SVG wordmark, condensed poster type, duotone print photography, sticker/annotation kit; no UI, animation or icon libraries  
Typography: self-hosted Oswald (poster display), Unbounded (brand lockup), Golos Text (body), Caveat (annotations) and JetBrains Mono (labels) — `public/fonts`, vendored by `scripts/fetch-fonts.py`  
Imagery: locally optimized WebP venue photography from the venue's Instagram (`public/images`) plus 60 generated red/cream/halftone print reprints (`public/images/duotone`, `scripts/generate-duotone.py`)  
Brand assets: generated poster-sheet favicon, app icons and per-locale Open Graph cards (`public/og`, `scripts/generate-brand-assets.py`)  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom `scripts/check-i18n.mjs` parity script, headless-Chrome QA audit  
Deployment: Vercel (fully static pre-rendering, no runtime dependencies, no cookies, no analytics)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — poster-sheet visual language, reference analysis, typography, collage system, image credits
- [docs/content](docs/content) — source data, poster copy grammar, translation policy and glossary
- [docs/qa](docs/qa) — verification reports and production screenshots
- [docs/ops](docs/ops) — GitHub and Vercel deployment runbook

## State

### Path

Initially built with DeepSeek Harness (`DeepSeek V4.1 Flash (Max, Orchestrator)`) and an Agent Team (lead, content, design, frontend home, frontend pages, documentation, QA/release); redesigned in v2 with the same harness and team.

1. Collected the venue's public identity, services and photography from `@cafe_mell_loungebar`
2. Verified the address, phone, coordinates, services and opening hours — including the confirmed Tuesday–Wednesday closure — from the venue's own Instagram and independent listings; recorded every source and the remaining owner questions in [docs/content/source-data.md](docs/content/source-data.md)
3. Defined the first "late-night collage" identity — billiard ink, billiard red, tungsten gold, cream type, starbursts, stickers and marquees — adapted from a billiard-club concept reference into Mell's own brand
4. Built the trilingual Next.js 16 + `next-intl` 4 App Router site (`ru`, `be`, `en`) with local photography and self-hosted fonts
5. Implemented the six localized routes (home, play, menu, events, gallery, visit) with SEO, hreflang, sitemap, Open Graph, responsive collage layouts and reduced-motion support
6. Documented the architecture, design system, content policy and deployment; verified with `pnpm check` and production builds
7. Launched on Vercel (project `mell-lounge`, team `kuzminklk-projects`) and verified the production routes on 2026-12-10
8. **v2 poster-sheet redesign:** after the user judged the first site too far from the reference, rebuilt the whole surface as a printed poster sheet — blobby MELL wordmark, condensed Oswald poster type, paper/ink/red print bands, duotone/halftone print photography, sticker/starburst/annotation system — with no new runtime dependencies (ADR 0007)
9. Re-released the v2 site on Vercel (deployment `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3`, application commit `cac7e083`) and verified 18/18 locale × route URLs, localized titles, poster markers, the localized 404 and the OG/duotone assets (see [QA report](docs/qa/2026-12-10-launch.md))

### Pages

| Route               | Contents                                                                                                                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`         | Home: poster hero (blobby MELL wordmark, duotone collage, giant facts, black booking bar), ticker, manifesto, four experiences, red booking band, menu teaser, gallery strip, events teaser, visit block |
| `/{locale}/play`    | Poster hero, billiards band with rules table, PlayStation 5 band, table-football red band, booking band with numbered steps                                                                              |
| `/{locale}/menu`    | Poster hero with the honest price annotation, kitchen board, bar board, hookah red band and the "full menu and prices in the room" note                                                                  |
| `/{locale}/events`  | Poster hero with occasion stickers, celebration formats and the three-step contact flow on the red band                                                                                                  |
| `/{locale}/gallery` | Poster hero with a duotone contact strip, twelve-photo contact sheet with a keyboard-operable lightbox and Instagram CTA                                                                                 |
| `/{locale}/visit`   | Poster hero with giant address/phone/hours facts, hours poster table (Tuesday–Wednesday closed), printed map card and links, booking CTA                                                                 |

### To-dos

- Replace the curated gallery selection with the owner's preferred photo set; the 2022 archive frames are the first to replace, and the credits file must be kept in sync
- Add a real menu with prices once the venue publishes one
- Consider a custom domain and a Yandex/Maps business-profile link
- Upgrade to Next.js 16.5 and add `global-not-found.js` for a fully styled server-rendered 404 shell (the current one is Next's error shell before hydration — documented in the QA report and runbook troubleshooting)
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
python3 scripts/fetch-fonts.py                # re-vendor self-hosted webfonts (incl. Oswald)
python3 scripts/fetch-and-optimize-images.py  # rebuild WebP photography from the local Instagram cache
python3 scripts/generate-duotone.py           # red/cream/halftone print reprints (20 bases × 3)
python3 scripts/generate-duotone.py --check   # validate the duotone manifest, aspect and size budget
python3 scripts/generate-brand-assets.py      # v2 favicon, app icons and poster-sheet OG cards
python3 scripts/generate-og.py                # per-locale Open Graph cards only (alias)
```

### Visit

Production: [https://mell-lounge.vercel.app](https://mell-lounge.vercel.app)

The v2 site is deployed on Vercel (project `mell-lounge`, team `kuzminklk-projects`) and the GitHub repository is connected: every push to `main` triggers a production deployment. See [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md).

### Clone

```bash
git clone https://github.com/kuzminklk/mell
```

## Structure

```text
messages/            ru.json (source), be.json, en.json — every user-facing string (long-form + poster layer)
public/
  brand/             generated brand mark sources (Mell ball mark, blobby M)
  fonts/             self-hosted Oswald, Unbounded, Golos Text, Caveat, JetBrains Mono WOFF2
  images/            optimized venue WebP photography (originals)
    duotone/         generated red/cream/halftone print reprints (20 × 3)
  og/                per-locale v2 poster-sheet Open Graph cards (1200×630)
scripts/             i18n parity, font/photo/duotone/brand/OG generators, headless-browser QA audit
src/app/[locale]/    locale layout (stage + paper sheet); home and the five routes; catch-all for the localized 404
src/app/             sitemap, robots and web app manifest route handlers
src/components/
  brand/             BlobWordmark, Doodles, MellMark, MellWordmark, Starburst, Sticker, Tape, Note
  layout/            poster masthead header, footer and shared layout pieces
  sections/          home and inner-page poster bands, one component + CSS Module each
  ui/                StageBackdrop, Photo, CtaBar, Ticker, NumberChip, SectionHeading, Reveal, Marquee, ArrowIcon
src/content/         language-independent data: photography manifest, venue facts, page data
src/i18n/            routing, request config and navigation helpers
src/lib/             site constants and SEO helpers
src/styles/          fonts, poster-sheet design tokens, base layer and shared component primitives
tests/               Vitest content, i18n, metadata, SEO-asset and security tests
docs/                specs, decisions, design, content, ops and qa
```

## Content & language policy

User-facing content is Russian, Belarusian and English; code, comments, commits and all documentation are English. Russian is the source catalogue and the basis for the Belarusian and English adaptations. Venue facts (address, phone, coordinates, hours) live in `src/content/venue.ts` and `src/lib/site.ts`; their sources are recorded in [docs/content/source-data.md](docs/content/source-data.md) and the writing rules in [docs/specs/content-policy.md](docs/specs/content-policy.md). v2 adds an additive `poster` copy layer for the short printed caps, `: LABEL` annotations, stickers, tickers, table labels and small print — it never replaces the long-form copy. The published schedule — Monday and Thursday–Sunday, with Tuesday and Wednesday closed — is encoded once in `src/content/venue.ts` and shown honestly in the visit table and the local-business structured data. There are no prices, dated events, forms or cookies anywhere on the site: booking happens by phone or Instagram.

## Credits

Design direction adapted from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) — a social-first billiard-club concept with a poster-sheet layout, oversized blobby type, stickers, starbursts and duotone photography. Mell adapted the grammar to its own paper/ink/red/gold brand and drew its own wordmark, copy and imagery; nothing from the reference is reused (see [ADR 0007](docs/decisions/0007-poster-sheet-redesign-v2.md) and [docs/design/reference-analysis.md](docs/design/reference-analysis.md)). Photography: the venue's public Instagram, [@cafe_mell_loungebar](https://www.instagram.com/cafe_mell_loungebar), credits in [docs/design/image-credits.md](docs/design/image-credits.md); the duotone/halftone reprints are derived from those same credited originals. Typefaces: Oswald, Unbounded, Golos Text, Caveat and JetBrains Mono, licensed under the SIL Open Font License 1.1 and self-hosted. Site by [Digital Belarus](https://digital-belarus.vercel.app) — Daniel Kuzmin.

## License

MIT — see [LICENSE](LICENSE).
