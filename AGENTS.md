# AGENTS.md

## Goal

Maintain and extend **Mell** — a trilingual (ru, be, en) website for a lounge bar and billiard club in Volkovysk, Belarus. It presents the venue's experiences (Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen, bar), its story, photography and booking channels. Since the v3 art-direction pass the site is **"Paper & Ink"** — a monochrome paper-collage print world (see Design rules). It is a statically rendered multi-page site with no backend, no customer data storage, no cookies and no analytics.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- next-intl 4 for locale routing, metadata and message catalogues.
- Hand-written CSS Modules and CSS custom properties; the v3 "Paper & Ink" design system lives in `src/styles/`. No Tailwind, no UI kit, no animation, icon or image libraries.
- Self-hosted webfonts in `public/fonts`: **Oswald** (condensed display), **Golos Text** (body), **JetBrains Mono** (typewriter small print/stamps), **Caveat** (rare handwriting), **Unbounded** (tiny brand lockup) — vendored by `scripts/fetch-fonts.py`. No new families in v3.
- Local WebP photography in `public/images` (originals, sourced from the venue's Instagram and credited in [docs/design/image-credits.md](docs/design/image-credits.md)) plus generated **monochrome print reprints** in `public/images/print/` — `<base>-ink.webp` and `<base>-halftone.webp` for all 24 photos (48 files, ≤120 KiB each) from `scripts/generate-print.py`. The v2 `public/images/duotone/` set is a deprecated compatibility fallback.
- Generated brand/OG assets: `public/brand/`, `public/favicon.svg`, `public/icon.png`, `public/apple-icon.png` and per-locale monochrome Open Graph cards in `public/og/`.
- Vitest for pure logic and content integrity. No end-to-end framework is installed; the headless-Chrome audit lives in `scripts/qa/browser-audit.mjs`.
- Deployment: Vercel, static/ISR output.

## Commands

```bash
pnpm dev             # local development, redirects / → a detected locale
pnpm build           # production build for all locales
pnpm start           # serve the production build
pnpm typecheck       # tsc --noEmit
pnpm lint            # eslint .
pnpm check:i18n      # message parity across ru/be/en
pnpm test            # vitest run
pnpm check           # all of the above
pnpm format          # prettier --write .
python3 scripts/fetch-fonts.py                # re-vendor webfonts (incl. Oswald)
python3 scripts/fetch-and-optimize-images.py  # rebuild WebP photography
python3 scripts/generate-print.py             # monochrome ink/halftone print reprints (24 × 2)
python3 scripts/generate-print.py --check     # validate the print manifest/aspect/size
python3 scripts/generate-brand-assets.py      # favicon, icons, monochrome OG cards
python3 scripts/generate-og.py                # per-locale OG cards only (alias)
node scripts/qa/browser-audit.mjs             # headless-browser QA against a running production build
```

`python3 scripts/generate-duotone.py` is the deprecated v2 duotone pipeline, kept only while the `Photo duotone` fallback exists.

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json`) is the source catalogue; `be.json` and `en.json` mirror its structure exactly. The additive `poster` namespace holds the short printed caps, `: LABEL` annotations, stamps, table labels and small print — never the long-form copy and never venue facts. v3 reuses that copy more selectively and added no new catalogue keys.

**Content belongs in `messages/`.** Do not hardcode user-facing copy in components. Arrays and objects that describe content are read with `t.raw()` and typed locally. Brand names, the wordmark `MELL`, the descriptor `lounge bar` and decorative Latin labels are the only exceptions. Language-independent facts (phone, coordinates, hours, image dimensions, map URLs) live in `src/lib/site.ts` and `src/content/*`, not in the catalogues. Poster strings follow the grammar in [docs/content/translation-notes.md](docs/content/translation-notes.md) (§3): caps-first, short, no terminal punctuation; the component draws arrows, stars and numbers. v3 keys that stop being rendered stay in all three catalogues on purpose — do not trim them as an optimisation.

**Structure and styling.** One section per file in `src/components/sections/` with a CSS Module next to it. Compose the v3 print system instead of inventing local variants: sheet and bands from `.stage`/`.sheet`/`.band--paper`/`.band--ink` (`.band--oxblood` for the single accent surface; deprecated `.band--red`/`--red-loud` render as ink and must not be used), poster type from `.poster-title` (one outlined line max per page) / `.poster-lead` / `.fact`, typewriter small print from `.typewriter`, annotations from `.label`/`.leader`, cut-out prints from `.cutout` (`--taped`/`--torn`/`--flat`/`--sm`/`--lg`, `.cutout__caption`), torn paper from `.torn`/`.torn-all--a|b|c`, stamps from `Stamp`/`.stamp`, registration marks from `CropMarks`/`.cropmarks`, texture from `.xerox`/`.halftone-soft`, tables from `.poster-table`/`.time-cell`/`.cell--closed`, spacing from `.band--airy`/`.band--calm`/`.print-stack`/`.print-gap` and `--space-print-*`. React primitives live in `src/components/brand/` (`BlobWordmark`, `Doodles`, `Stamp`, `MellMark`, `MellWordmark`, `Starburst`, `Sticker`, `Tape`, `Note`) and `src/components/ui/` (`StageBackdrop`, `Photo`, `CropMarks`, `CtaBar`, `SectionHeading`, `NumberChip`, `Reveal`, `Ticker`, `Marquee`, `ArrowIcon`); their props are documented in [docs/design/collage-system.md](docs/design/collage-system.md). Reference design tokens from `src/styles/tokens.css`; never hardcode colours, type sizes, spacing or motion durations, and never re-colour individual components inside a band — the surface scopes remap semantic tokens. Raw hex values exist only in `src/styles/tokens.css` and generated assets.

**Pages.** Routes live under `src/app/[locale]/` — home and `play`, `menu`, `events`, `gallery`, `visit`. The locale layout wraps the site in the print shell: `.stage` → `StageBackdrop` (a monochrome halftone venue print) → `.sheet` with the skip link, `Header`, `main#main` and `Footer`; it also emits the `BarOrPub` JSON-LD from the shared venue constants. v3 is deliberately simpler: the home page is `Hero` (type-only cover, no photo) → `Manifesto` → `Experiences` → `MenuTeaser` → `GalleryStrip` → `VisitBlock` (hero + 5 bands; no ticker, no booking-steps band, no events teaser), and every inner route is a page hero + one calm content band + one closing CTA band (`PlayHero`/`PlayBilliards`/`PlayCta`, `MenuHero`/`MenuBoard`/`MenuCta`, `EventsHero`/`EventsFormats`/`EventsHow`, `GalleryHero`/`GalleryGrid`/`GalleryCta`, `VisitHero`/`VisitPractical`/`VisitCta`). Every page exports localized metadata through `pageMetadata()` and appears in `src/app/sitemap.ts` via the `routes` list in `src/lib/site.ts`. Unknown routes under a locale are caught by `src/app/[locale]/[...rest]/page.tsx`, which calls `notFound()` so the localized 404 renders in the site shell; the raw server HTML for that case is still Next's error shell on 16.4.6 (documented QA/runbook follow-up: Next 16.5 `global-not-found.js`). Client JavaScript is limited to the header/mobile menu, the `Reveal` scroll-reveal wrapper and the gallery lightbox. Adding a page means: route directory + one `h1` + catalogue namespaces (long-form and `poster`) in all three locales + entry in `routes` + spec/QA update — and respect the v3 element budgets.

**Design rules — "Paper & Ink" (v3).**

- **Two-tone print world.** Aged paper stocks (`#e9e1cf` sheet, `#f2ebd9` light, `#ded3bc` deep) and warm ink (`#16130f`, `#3d372e` soft, `#5c5347` mid). Only one accent: oxblood `#a3261b` (`#7e1c14` text on paper), used on **at most one small element per page** (the primary CTA or one stamp). Gold is retired (tokens resolve to warm ink); large billiard-red bands are retired (`.band--red` renders as ink); no glows, no gradients, no multi-hue anything. The optional `.band--oxblood` / `.surface-oxblood` scope exists but appears once per page at most.
- **Sheet and bands.** One paper `.sheet` on the ink `.stage`, with visible margins and at most one hard shadow. Alternate only paper and ink surfaces; the deprecated red-band classes must not be used in new work. Fewer and larger bands, generous empty paper, editorial asymmetry.
- **Print collage.** Photos look cut out and pasted: `.cutout` frames with a thick paper border, hard offset shadow, slight rotation, optional masking tape (`.cutout--taped`) and torn silhouette (`.cutout--torn`); torn paper strips (`.torn`, `.torn-all--a|b|c`); stamps (`Stamp`), registration/crop marks (`CropMarks`), xerox/halftone overlays, typewriter small print. Rotation is decorative only — never rotate body copy, labels, buttons or links.
- **Typography.** Oswald carries all display type (headlines, subheads, CTA bars, giant facts), uppercase with tight tracking; Golos Text is body; JetBrains Mono is the typewriter voice for small print and stamps; Caveat is rare handwriting; Unbounded is only the tiny lockup. At most **one outlined line per page** (in the page hero). The v2 ghost/misregistration variants are retired from use.
- **Element budgets (hard).** Hero = shell nav, three eyebrow words, a two-line descriptor (max one outlined line), the giant blob wordmark, four label+leader pairs and one black CTA bar (+0–1 small-print line) — **no hero photo**. Home = hero + max six bands. Per band: ≤6 element groups, max 1 rough star (`Starburst variant="rough"`), ≤2 sticker-like labels, ≤1 stamp, ≤1 tape, ≤1 crop-marks frame. Per page: ≤1 oxblood element, ≤6 mono prints on the home page. No tickers (optionally one thin site-wide strip, not currently used), no ghost variants, no gold, no red bands, no booking-steps band on home. Empty paper is part of the composition — when in doubt, remove an element.
- **Photography.** Real venue photography only, reprinted as monochrome prints through `Photo treatment="ink|halftone"` (the v2 `duotone` prop is deprecated); ink-on-paper is the default, halftone is the texture. Full colour is a rare exception for food prints only. Never stock/AI imagery, never hotlinked Instagram CDN URLs, never promo text baked into collage images. Every photo keeps its localized alt text.
- **Print, not screen.** Flats, 1 px hairlines, hard offset shadows, paper grain/xerox, stamps and crop marks replace gradients, blurs, glows and glass effects. Flat ink only.
- **Motion.** Restrained and physical: `Reveal` fades/slides once, chips/prints get a small tactile hover, nothing else. No parallax, no scroll-jacking, no motion library; `prefers-reduced-motion` disables everything non-essential while keeping content visible.
- **Reference discipline.** The [KIKS reference](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) is an art-direction study — adapted, not cloned (ADR 0008 supersedes the visual layer of ADR 0007, which superseded ADR 0003). The reference's palette, copy, lettering paths and assets are not used; `BlobWordmark` and the stamps are drawn from scratch for Mell.

**Accessibility.** Semantic landmarks, one `h1` per page, visible focus states, keyboard-operable mobile menu and gallery lightbox, WCAG AA contrast, `prefers-reduced-motion` respected. Do not remove the skip link. v3 contrast pairs are measured in [docs/design/visual-language.md](docs/design/visual-language.md): ink/paper 14.23:1, ink-soft 9.04:1, ink-mid 5.80:1, paper/ink 14.23:1, oxblood/paper 5.66:1, paper/oxblood 6.20:1; `--muted` #8b8172 on paper is 2.94:1 and may only be used decoratively or for large text, never small text. Photos (including monochrome prints) have meaningful localized alt text; decorative SVG — blob lettering when labelled elsewhere, rough stars, doodles, stage backdrop, grain — is `aria-hidden`. The mobile menu must stay `inert` when closed, trap focus, close on Escape and return focus to its toggle; the gallery lightbox must be keyboard-operable with labelled controls and focus return. Torn edges, rotations and overlaps are decorative and may hide below 620 px rather than cut reading content; poster tables use real `<table>`/`<th>` and mark closed days with text, not colour only. The element budgets never justify removing an accessibility feature.

**Performance.** No new runtime libraries for effects; use CSS and small client components. Preload only the core Cyrillic and Latin subsets: Oswald, Unbounded and Golos Text (`unbounded-*`, `oswald-*`, `golos-text-*` in the locale layout). Avoid external requests: no CDN fonts, no analytics, no third-party scripts. Photography is pre-optimized WebP with intrinsic dimensions in `src/content/media.ts`; monochrome print reprints stay within the ~120 KiB per-file generation budget (48 files); brand/OG assets are generated, never fetched at runtime.

**i18n.** Locale routing uses `localePrefix: 'always'`, default locale `ru`, `localeCookie: false` and `alternateLinks: true`. Add a key to all three catalogues at once and run `pnpm check:i18n`; the script enforces identical shape, array lengths, literal values, non-empty strings and ICU placeholders, and rejects leftover placeholder copy. This applies to the additive `poster` layer too — poster arrays are consumed by index, so resizing/reordering one requires a matching component change. Preserve ICU placeholders and array lengths across locales. Metadata must be locale-specific and include canonical + hreflang alternates. Translate labels, never venue facts. `/be` is the longest locale — check headline breaks and chips there first.

**Security and privacy.** No cookies, analytics or server storage. The language lives in the URL; booking happens through `tel:` links and Instagram DMs. External links use `rel="noreferrer"`; no third-party embeds or map iframes. Never commit secrets; deployment credentials live outside the repository (see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md)).

**Git.** Work is committed in **atomic, revertible commit blocks** in English: split multi-feature tasks into independent logical commits (for example: design foundation, pages/shell, photography/assets, documentation) so any particular change can be discarded cleanly via `git revert <sha>`. Every commit must leave the codebase building and passing `pnpm check` on its own. Do not commit `.next`, `node_modules`, `.env*`, `.cache`, local screenshots, `.cache/design-v2` or `.cache/design-v3` prototypes or generated test output. In the orchestrated build, only the Lead runs commits.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits to `origin main` to trigger automatic Git-integrated production builds for `https://mell-lounge.vercel.app` (project `mell-lounge`, team `kuzminklk-projects`). The runbook records the current verified release and deployment ids. Never print, log or commit Vercel tokens or deploy hooks. After deploying, wait for the deployment to reach `READY` and verify HTTP 200 responses across `/ru`, `/be`, `/en` and every route.

**Commit trailers.** Every commit authored by an AI agent must end with two Git trailers, after a blank line:

```
Agent: <harness name>
Model: <model id>
```

Use the actual harness and model that produced the commit, placing effort/tier qualifiers in parentheses (never `Flash Max`):

- DeepSeek Harness runs: `Agent: DeepSeek Harness` / `Model: DeepSeek V4.1 Flash (Max)`
- Plain model IDs when no qualifier applies: `Agent: Claude Code` / `Model: claude-sonnet-4-5`

`Orchestrator` is reserved for Antigravity plan/execute runs and is never added to DeepSeek Harness trailers.

Add them with:

```bash
git commit -m "type(scope): summary" \
  --trailer "Agent: <harness name>" \
  --trailer "Model: <model id>"
```

Trailers are the final block of the message; never put a signature after them. Human-authored commits may omit trailers, and agents must not add trailers on behalf of a human author. Do not duplicate trailers when amending.

## Documentation map

- [docs/README.md](docs/README.md) — documentation index and reading order.
- `docs/specs` — behaviour and acceptance criteria for each feature (status per spec).
- `docs/decisions` — architecture decision records (context, decision, consequences, alternatives); ADR 0008 is the current visual system, ADR 0007 is the v2 record (superseded for its visual layer), ADR 0003 is superseded.
- [docs/design/README.md](docs/design/README.md) — v3 "Paper & Ink" visual language, [reference analysis](docs/design/reference-analysis.md), [typography](docs/design/typography.md), [collage system](docs/design/collage-system.md), image credits, and the designer's [ADR-0008 input notes](docs/design/adr-0008-input.md).
- [docs/content/source-data.md](docs/content/source-data.md) and [docs/content/translation-notes.md](docs/content/translation-notes.md) — venue source data, poster copy grammar, translation policy and glossary.
- `docs/ops` — GitHub/Vercel deployment runbook.
- `docs/qa` — verification reports and production screenshots.

Keep documentation honest: mark behaviour as planned, implemented or verified, never record a QA result that was not measured, and fix or remove dead relative links. Update the relevant spec and add an ADR when changing behaviour, content policy, visual language or infrastructure.
