## About

### Description

«Mell» is the trilingual (Russian, Belarusian, English) website of **Mell — lounge bar & billiard club in Volkovysk, Belarus** (ул. Зенитчиков, 19Б). It is a fast, statically pre-rendered multi-page site that presents the venue as a social experience rather than a sports hall: Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen and bar — with table booking by phone or Instagram.

Since the v3 art-direction pass the site is **"Paper & Ink"**: a monochrome, aged-paper print world in which the whole site is a collage-zine sheet — aged paper stocks, warm ink, cut-out monochrome prints with thick paper borders and hard shadows, torn-paper strips, a few stamps and crop marks, condensed Oswald headlines, typewriter small print and the giant hand-built blobby `MELL` wordmark. One sparse oxblood accent (a CTA or a single stamp) is the only colour on the page. The direction is deliberately restrained — fewer, larger bands and far fewer decorative parts, with empty paper doing compositional work — and is adapted from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) without cloning it (see [ADR 0008](docs/decisions/0008-monochrome-paper-ink-v3.md) and [docs/design/reference-analysis.md](docs/design/reference-analysis.md)).

![Mell landing page](docs/qa/screenshots/desktop-hero.png)

### Technologies

Development: Visual Studio Code, artificial-intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict), Turbopack  
Internationalisation: `next-intl` 4 — Russian (`ru`), Belarusian (`be`), English (`en`), default `ru`  
Styling: hand-written CSS Modules, CSS custom properties, design tokens  
Design system: v3 "Paper & Ink" — monochrome paper/ink scopes, torn/cut-out and stamp/crop-mark utilities, condensed poster type, element budgets; no UI, animation or icon libraries  
Typography: self-hosted Oswald (poster display), Unbounded (brand lockup), Golos Text (body), Caveat (rare handwriting) and JetBrains Mono (typewriter small print and stamps) — `public/fonts`, vendored by `scripts/fetch-fonts.py`; no new font families in v3  
Imagery: locally optimized WebP venue photography from the venue's Instagram (`public/images`) plus 48 generated monochrome print reprints — ink-on-paper and coarse halftone for all 24 photos (`public/images/print`, `scripts/generate-print.py`)  
Brand assets: generated monochrome favicon, app icons and per-locale Open Graph cards (`public/og`, `scripts/generate-brand-assets.py`)  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom `scripts/check-i18n.mjs` parity script, headless-Chrome QA audit  
Deployment: Vercel (fully static pre-rendering, no runtime dependencies, no cookies, no analytics)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — v3 visual language, reference analysis, typography, collage system, image credits
- [docs/content](docs/content) — source data, poster copy grammar, translation policy and glossary
- [docs/qa](docs/qa) — verification reports and production screenshots
- [docs/ops](docs/ops) — GitHub and Vercel deployment runbook

## State

### Path

Initially built with DeepSeek Harness and an Agent Team (lead, content, design, frontend home, frontend pages, documentation, QA/release); redesigned in v2 and reduced in v3 with the same harness and team.

1. Collected the venue's public identity, services and photography from `@cafe_mell_loungebar`
2. Verified the address, phone, coordinates, services and opening hours — including the confirmed Tuesday–Wednesday closure — from the venue's own Instagram and independent listings; recorded every source and the remaining owner questions in [docs/content/source-data.md](docs/content/source-data.md)
3. Defined the first "late-night collage" identity — billiard ink, billiard red, tungsten gold, cream type, starbursts, stickers and marquees — adapted from a billiard-club concept reference into Mell's own brand
4. Built the trilingual Next.js 16 + `next-intl` 4 App Router site (`ru`, `be`, `en`) with local photography and self-hosted fonts
5. Implemented the six localized routes (home, play, menu, events, gallery, visit) with SEO, hreflang, sitemap, Open Graph, responsive layouts and reduced-motion support
6. Documented the architecture, design system, content policy and deployment; verified with `pnpm check` and production builds
7. Launched on Vercel (project `mell-lounge`, team `kuzminklk-projects`) and verified the production routes on 2026-12-10
8. **v2 poster-sheet redesign:** rebuilt the surface as a printed poster sheet — blobby MELL wordmark, condensed Oswald poster type, paper/ink/red print bands, duotone/halftone photography, sticker/starburst/annotation system — and released it on Vercel (ADR 0007)
9. **v3 "Paper & Ink" reduction:** re-read the reference, moved to a monochrome paper-and-ink print world with one sparse oxblood accent, cut-out/torn collage prints, a deterministic monochrome print pipeline and hard element budgets — deliberately removing roughly half of the v2 decoration (ADR 0008)
10. Simplified the shell and every page to a hero + one or two calm content bands + one closing CTA band, with no new catalogue keys, fonts or runtime dependencies
11. Released and verified v3 "Paper & Ink" on Vercel on 2026-12-14 (deployment `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX`, application commit `f9db35b`): 18/18 locale × route URLs `200`, assets `200`, `/` → `/ru`, unknown route → `404`, release tree passing `pnpm check` (109/109 tests); see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md) and the [QA report](docs/qa/2026-12-10-launch.md)

### Pages

| Route               | Contents                                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/{locale}`         | Home: type-only print cover (eyebrow words, two-line descriptor, giant blob wordmark, four label pairs, one black CTA bar — no hero photo), ink intro band with a cut-out collage, numbered experiences list, menu teaser, gallery strip and a closing visit block |
| `/{locale}/play`    | Paper hero with two mono prints, one calm billiards band (facts, PS5 and table-football notes, rules table) and a closing booking CTA band                                                                                                                         |
| `/{locale}/menu`    | Paper hero with two prints, one printed menu band (kitchen, bar and hookah rows) and the honest "full menu and prices in the room" note with the CTA                                                                                                               |
| `/{locale}/events`  | Paper hero, one celebration-formats band and a closing three-step contact band with the CTA                                                                                                                                                                        |
| `/{locale}/gallery` | Paper hero, the twelve-photo contact sheet with a keyboard-operable lightbox, and a closing Instagram CTA band                                                                                                                                                     |
| `/{locale}/visit`   | Paper hero, one practical ink band (address/phone facts, printed hours table with Tuesday–Wednesday closed, map links and a small map print) and a closing booking CTA band                                                                                        |

### To-dos

- Replace the curated gallery selection with the owner's preferred photo set; the 2022 archive frames are the first to replace, and the credits file must be kept in sync
- Add a real menu with prices once the venue publishes one
- Consider a custom domain and a Yandex/Maps business-profile link
- Upgrade to Next.js 16.5 and add `global-not-found.js` for a fully styled server-rendered 404 shell (the current one is Next's error shell before hydration — documented in the QA report and runbook troubleshooting)
- Retire the v2 duotone pipeline and `public/images/duotone` compatibility set (the deprecated `Photo duotone` fallback is the only remaining consumer)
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
python3 scripts/generate-print.py             # monochrome ink/halftone print reprints (24 bases × 2)
python3 scripts/generate-print.py --check     # validate the print manifest, aspect and size budget
python3 scripts/generate-brand-assets.py      # v3 monochrome favicon, app icons and OG cards
python3 scripts/generate-og.py                # per-locale Open Graph cards only (alias)
```

The v2 `scripts/generate-duotone.py` set is kept only as the deprecated `Photo duotone` fallback; new work uses `Photo treatment`.

### Visit

Production: [https://mell-lounge.vercel.app](https://mell-lounge.vercel.app)

The site is deployed on Vercel (project `mell-lounge`, team `kuzminklk-projects`) and the GitHub repository is connected: every push to `main` triggers a production deployment. See [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md) for the current verified release and deployment records.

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
    print/           generated monochrome print reprints (24 bases × ink/halftone = 48)
    duotone/         legacy v2 duotone reprints (deprecated fallback)
  og/                per-locale monochrome Open Graph cards (1200×630)
scripts/             i18n parity, font/photo/print/brand/OG generators, headless-browser QA audit
src/app/[locale]/    locale layout (stage + paper sheet); home and the five routes; catch-all for the localized 404
src/app/             sitemap, robots and web app manifest route handlers
src/components/
  brand/             BlobWordmark, Doodles, Stamp, MellMark, MellWordmark, Starburst, Sticker, Tape, Note
  layout/            quiet print masthead header, colophon footer and shared layout pieces
  sections/          home and inner-page print bands, one component + CSS Module each
  ui/                StageBackdrop, Photo, CropMarks, CtaBar, SectionHeading, NumberChip, Reveal, Ticker, Marquee, ArrowIcon
src/content/         language-independent data: photography manifest, venue facts, page data
src/i18n/            routing, request config and navigation helpers
src/lib/             site constants and SEO helpers
src/styles/          fonts, monochrome design tokens, base layer and shared component primitives
tests/               Vitest content, i18n, metadata, SEO-asset and security tests
docs/                specs, decisions, design, content, ops and qa
```

## Content & language policy

User-facing content is Russian, Belarusian and English; code, comments, commits and all documentation are English. Russian is the source catalogue and the basis for the Belarusian and English adaptations. Venue facts (address, phone, coordinates, hours) live in `src/content/venue.ts` and `src/lib/site.ts`; their sources are recorded in [docs/content/source-data.md](docs/content/source-data.md) and the writing rules in [docs/specs/content-policy.md](docs/specs/content-policy.md). The additive `poster` copy layer holds the short printed caps, `: LABEL` annotations, stamps, table labels and small print — v3 reuses that copy more selectively and added **no new catalogue keys**; keys that v3 stops rendering stay in the catalogues on purpose. Monochrome print reprints are derived from the same credited originals and need no separate credits. The published schedule — Monday and Thursday–Sunday, with Tuesday and Wednesday closed — is encoded once in `src/content/venue.ts` and shown honestly in the visit table and the local-business structured data. There are no prices, dated events, forms or cookies anywhere on the site: booking happens by phone or Instagram.

## Credits

Design direction adapted from the [KIKS billiard-club website concept on Behance](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) — a two-tone print world with a paper-collage, retro-print character. Mell adapted the grammar to its own aged-paper/ink/oxblood palette, drew its own wordmark, letters, stamps and layout, and uses its own copy and photography; nothing from the reference is reused (see [ADR 0008](docs/decisions/0008-monochrome-paper-ink-v3.md) and [docs/design/reference-analysis.md](docs/design/reference-analysis.md)). Photography: the venue's public Instagram, [@cafe_mell_loungebar](https://www.instagram.com/cafe_mell_loungebar), credits in [docs/design/image-credits.md](docs/design/image-credits.md); the monochrome print reprints are derived from those same credited originals. Typefaces: Oswald, Unbounded, Golos Text, Caveat and JetBrains Mono, licensed under the SIL Open Font License 1.1 and self-hosted. Site by [Digital Belarus](https://digital-belarus.vercel.app) — Daniel Kuzmin.

## License

MIT — see [LICENSE](LICENSE).
