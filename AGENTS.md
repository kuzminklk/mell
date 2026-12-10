# AGENTS.md

## Goal

Maintain and extend **Mell** — a trilingual (ru, be, en) website for a lounge bar and billiard club in Volkovysk, Belarus. It presents the venue's experiences (Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen, bar), its story, photography and booking channels. Since the v2 art-direction pass the site is a **printed poster sheet** pinned over the dark venue (see Design rules). It is a statically rendered multi-page site with no backend, no customer data storage, no cookies and no analytics.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- next-intl 4 for locale routing, metadata and message catalogues.
- Hand-written CSS Modules and CSS custom properties; the v2 poster-sheet design system lives in `src/styles/`. No Tailwind, no UI kit, no animation, icon or image libraries.
- Self-hosted webfonts in `public/fonts`: **Oswald** (condensed poster display), **Unbounded** (small brand lockup), **Golos Text** (body), **Caveat** (handwriting), **JetBrains Mono** (labels/small print) — vendored by `scripts/fetch-fonts.py`.
- Local WebP photography in `public/images` (originals, sourced from the venue's Instagram and credited in [docs/design/image-credits.md](docs/design/image-credits.md)) plus generated duotone/halftone print reprints in `public/images/duotone` (20 bases × 3 variants) from `scripts/generate-duotone.py`.
- Generated brand/OG assets: `public/brand/`, `public/favicon.svg`, `public/icon.png`, `public/apple-icon.png` and per-locale poster-sheet Open Graph cards in `public/og/`.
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
python3 scripts/generate-duotone.py           # red/cream/halftone print reprints
python3 scripts/generate-duotone.py --check   # validate the duotone manifest/aspect/size
python3 scripts/generate-brand-assets.py      # favicon, icons, poster-sheet OG cards
python3 scripts/generate-og.py                # per-locale OG cards only (alias)
node scripts/qa/browser-audit.mjs             # headless-browser QA against a running production build
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json`) is the source catalogue; `be.json` and `en.json` mirror its structure exactly. The v2 `poster` namespace is additive: it holds short printed caps, `: LABEL` annotations, stickers, tickers, table labels and small print — never the long-form copy and never venue facts.

**Content belongs in `messages/`.** Do not hardcode user-facing copy in components. Arrays and objects that describe content are read with `t.raw()` and typed locally. Brand names, the wordmark `MELL`, the descriptor `lounge bar` and decorative Latin labels are the only exceptions. Language-independent facts (phone, coordinates, hours, image dimensions, map URLs) live in `src/lib/site.ts` and `src/content/*`, not in the catalogues. Poster strings follow the grammar in [docs/content/translation-notes.md](docs/content/translation-notes.md) (§3): caps-first, short, no terminal punctuation; the component draws arrows, stars and numbers.

**Structure and styling.** One section per file in `src/components/sections/` with a CSS Module next to it. Compose the v2 poster system instead of inventing local variants: layout bands from `.stage`/`.sheet`/`.band--paper|--ink|--red|--red-loud`/`.band__inner`, poster type from `.poster-title`, `.poster-lead`, `.fact`, `.smallprint`, annotations from `.label`, `.leader`, `.annotation`/`Note`, chips/stars from `.sticker`, `.tape`, `.num-chip` and the `Starburst`/`Doodles` components, CTA/ticker from `.cta-bar`/`.ticker`, tables from `.poster-table`/`.time-cell`/`.cell--closed`, prints from `.paper-frame`/`.img-print`/`Photo duotone`, wordmarks from `.blob-wordmark`/`.blob-crop`, and composition utilities `.pull-up`/`.pull-down`/`.crop-box`/`.cols-*`. Legacy v1 class names still work. React primitives live in `src/components/brand/` (`BlobWordmark`, `Doodles`, `MellMark`, `MellWordmark`, `Starburst`, `Sticker`, `Tape`, `Note`) and `src/components/ui/` (`StageBackdrop`, `Photo`, `CtaBar`, `Ticker`, `NumberChip`, `SectionHeading`, `Reveal`, `Marquee`, `ArrowIcon`); their props are documented in [docs/design/collage-system.md](docs/design/collage-system.md). Reference design tokens from `src/styles/tokens.css`; never hardcode colours, type sizes, spacing or motion durations, and never re-colour individual components inside a band — the band scopes remap semantic tokens. Raw hex values exist only in `src/styles/tokens.css` and generated assets.

**Pages.** Routes live under `src/app/[locale]/` — home and `play`, `menu`, `events`, `gallery`, `visit`. The locale layout wraps the site in the poster shell: `.stage` → `StageBackdrop` → `.sheet` with the skip link, `Header`, `main#main` and `Footer`; it also emits the `BarOrPub` JSON-LD from the shared venue constants. Each route composes its own poster bands and opens with its own hero section (`Hero`, `PlayHero`, `MenuHero`, `EventsHero`, `GalleryHero`, `VisitHero`); the home order is Hero → Ticker → Manifesto → Ticker → Experiences → BookingSteps → MenuTeaser → GalleryStrip → EventsTeaser → VisitBlock. Every page exports localized metadata through `pageMetadata()` and appears in `src/app/sitemap.ts` via the `routes` list in `src/lib/site.ts`. Unknown routes under a locale are caught by `src/app/[locale]/[...rest]/page.tsx`, which calls `notFound()` so the localized 404 renders in the site shell; the raw server HTML for that case is still Next's error shell on 16.4.6 (documented QA/runbook follow-up: Next 16.5 `global-not-found.js`). Client JavaScript is limited to the header/mobile menu, the `Reveal` scroll-reveal wrapper and the gallery lightbox. Adding a page means: route directory + one `h1` + catalogue namespaces (long-form and `poster`) in all three locales + entry in `routes` + spec/QA update.

**Design rules — the printed poster sheet (v2).**

- **Sheet-on-backdrop.** One warm paper sheet (`.sheet`, `#efe3cc` stock by default) with grain, hard shadow and visible dark margins floats over the fixed dim duotone venue backdrop (`.stage`, `StageBackdrop`). Never make the stage a section background and never use multiple sheets.
- **Print bands.** Sections are hard-edged full-width bands: `.band--paper`, `.band--ink`, `.band--red` (billiard red, cream type only, 4.73:1) and the optional `.band--red-loud` (bright red, ink type, 5.63:1). Alternate paper/ink, keep 0–2 red bands per page, and let elements cross band edges with `.pull-up`/`.pull-down`.
- **Palette roles.** Warm paper is the dominant surface; ink is the second voice; billiard red (`#d8232f`) is the energetic print accent (band, primary CTA, markers, photo offsets); tungsten gold (`#e9a13b`) is a **micro accent only** — stars, tiny labels, focus — never body text and never a large field. Gold as text on paper is forbidden (1.72:1). No green/blue UI hues and no multi-hue gradients (venue photography may show the green cloth).
- **Poster typography.** Oswald (`--font-poster`) carries all display type: uppercase, line-height 0.9, tight tracking, with `.poster-title--outline` and `.poster-title--ghost-red|--ghost-ink|--ghost-paper` misregistration variants. Golos Text is body copy, JetBrains Mono is `: LABEL` annotations and small print, Caveat is handwriting. Unbounded is only the small brand lockup (`MellWordmark`, `MellMark`) — never a v2 headline.
- **Wordmark.** The hero and the cropped footer use the hand-built SVG `BlobWordmark` (four capsule-stroke bean letters, scribble loops, tiny spaced `M E L L`), tones `ink`/`cream`/`paper`/`red`/`outline`, sizes `hero`/`band`/`accent`; it is brand-Latin only and must keep its accessible label (or be `decorative` when real MELL text is adjacent).
- **Print, not glow.** Flats, 1 px hairlines, hard offset shadows (`--shadow-hard`, `--shadow-hard-red`), paper grain/hatch and misregistration replace gradients, blurs and glass effects; only the two defined accent glows may be used, sparingly.
- **Annotation density.** Every band needs a display headline, at least two annotation/label elements, one photographic print or table and one sticker/star/doodle; small-print columns are first-class content. Cap decoration at roughly one sticker + one star + one doodle per band, and keep 1–3 duotone prints.
- **Photography.** Real venue photography only. The default collage treatment is the generated duotone/halftone reprint (`Photo duotone="red|cream|halftone"`, `print`) mounted in a `.paper-frame` (taped, tilted ±1.5–4°, hard shadow); full colour is for food prints and the backdrop source. Never bake promo/social text into collage images; never hotlink Instagram CDN URLs; never add stock or AI imagery.
- **Motion.** Tickers scroll and pause on hover/focus, chips/photos get a 2 px tactile hover, `Reveal` fades/slides once. No parallax, no scroll-jacking and no motion library; `prefers-reduced-motion` disables everything non-essential while keeping content visible.
- **Reference discipline.** The [KIKS reference](https://www.behance.net/gallery/253308453/KIKS-Tilda-Website-Design-for-a-Billiard-Club) is an art-direction study — adapted, not cloned (ADR 0007 supersedes the visual layer of ADR 0003). No reference asset, palette, typeface, copy or lettering path is used; `BlobWordmark` is drawn from scratch for `MELL`.

**Accessibility.** Semantic landmarks, one `h1` per page, visible focus states, keyboard-operable mobile menu and gallery lightbox, WCAG AA contrast, `prefers-reduced-motion` respected. Do not remove the skip link. Photos (including duotone reprints) have meaningful localized alt text. Decorative SVG — doodles, stars, blob lettering when labelled elsewhere, stage backdrop, grain — is `aria-hidden`; tickers are `aria-hidden` by default. The mobile menu must stay `inert` when closed, trap focus, close on Escape and return focus to its toggle; the gallery lightbox must be keyboard-operable with labelled controls and focus return. Rotation/overlap is decorative only — never rotate body copy, labels or links — and overlapping decorations must hide below 620 px rather than cut content. Poster tables use real `<table>`/`<th>` and mark closed days with text, not colour only.

**Performance.** No new runtime libraries for effects; use CSS and small client components. Preload only the core Cyrillic and Latin subsets: Oswald, Unbounded and Golos Text (`unbounded-*`, `oswald-*`, `golos-text-*` in the locale layout). Avoid external requests: no CDN fonts, no analytics, no third-party scripts. Photography is pre-optimized WebP with intrinsic dimensions in `src/content/media.ts`; duotone reprints stay within the ~120 KiB per-file generation budget; brand/OG assets are generated, never fetched at runtime.

**i18n.** Locale routing uses `localePrefix: 'always'`, default locale `ru`, `localeCookie: false` and `alternateLinks: true`. Add a key to all three catalogues at once and run `pnpm check:i18n`; the script enforces identical shape, array lengths, literal values, non-empty strings and ICU placeholders, and rejects leftover placeholder copy. This applies to the additive `poster` layer too — poster arrays are consumed by index, so resizing/reordering one requires a matching component change. Preserve ICU placeholders and array lengths across locales. Metadata must be locale-specific and include canonical + hreflang alternates. Translate labels, never venue facts. `/be` is the longest locale — check poster headline breaks and chips there first.

**Security and privacy.** No cookies, analytics or server storage. The language lives in the URL; booking happens through `tel:` links and Instagram DMs. External links use `rel="noreferrer"`; no third-party embeds or map iframes. Never commit secrets; deployment credentials live outside the repository (see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md)).

**Git.** Work is committed in **atomic, revertible commit blocks** in English: split multi-feature tasks into independent logical commits (for example: foundation, design system, pages/copy, photography, documentation) so any particular change can be discarded cleanly via `git revert <sha>`. Every commit must leave the codebase building and passing `pnpm check` on its own. Do not commit `.next`, `node_modules`, `.env*`, `.cache`, local screenshots, `.cache/design-v2` prototypes or generated test output. In the orchestrated build, only the Lead runs commits.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits to `origin main` to trigger automatic Git-integrated production builds for `https://mell-lounge.vercel.app` (project `mell-lounge`, team `kuzminklk-projects`; v2 released 2026-12-10, deployment `dpl_7ZnJEYtdRwpKgY842F64JTWyazz3`, application commit `cac7e083`). Never print, log or commit Vercel tokens or deploy hooks. After deploying, wait for the deployment to reach `READY` and verify HTTP 200 responses across `/ru`, `/be`, `/en` and every route.

**Commit trailers.** Every commit authored by an AI agent must end with two Git trailers, after a blank line:

```
Agent: <harness name>
Model: <model id>
```

Use the actual harness and model that produced the commit, placing effort/tier and role qualifiers in parentheses (comma-separated when both apply):

- Direct runs: `Agent: DeepSeek Harness` / `Model: DeepSeek V4.1 Flash (Max)`
- Plan/execute (orchestrated) runs: `Agent: DeepSeek Harness` / `Model: DeepSeek V4.1 Flash (Max, Orchestrator)`
- Plain model IDs when no qualifier applies: `Agent: Claude Code` / `Model: claude-sonnet-4-5`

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
- `docs/decisions` — architecture decision records (context, decision, consequences, alternatives); ADR 0007 is the current visual system, ADR 0003 is superseded for its visual layer.
- [docs/design/README.md](docs/design/README.md) — poster-sheet visual language, [reference analysis](docs/design/reference-analysis.md), [typography](docs/design/typography.md), [collage system](docs/design/collage-system.md), image credits.
- [docs/content/source-data.md](docs/content/source-data.md) and [docs/content/translation-notes.md](docs/content/translation-notes.md) — venue source data, poster copy grammar, translation policy and glossary.
- `docs/ops` — GitHub/Vercel deployment runbook.
- `docs/qa` — verification reports and production screenshots.

Keep documentation honest: mark behaviour as planned, implemented or verified, never record a QA result that was not measured, and fix or remove dead relative links. Update the relevant spec and add an ADR when changing behaviour, content policy, visual language or infrastructure.
