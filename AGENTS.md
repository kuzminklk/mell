# AGENTS.md

## Goal

Maintain and extend **Mell** — a trilingual (ru, be, en) website for a lounge bar and billiard club in Volkovysk, Belarus. It presents the venue's experiences (Russian billiards and American pool on red and green cloth, PlayStation 5, table football, hookah, kitchen, bar), its story, photography and booking channels. It is a statically rendered multi-page site with no backend, no customer data storage, no cookies and no analytics.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- next-intl 4 for locale routing, metadata and message catalogues.
- Hand-written CSS Modules and CSS custom properties. No Tailwind, no UI kit, no animation libraries.
- Self-hosted webfonts in `public/fonts` (Unbounded display, Golos Text body, Caveat annotations, JetBrains Mono labels), vendored by `scripts/fetch-fonts.py`.
- Local WebP photography in `public/images`, sourced from the venue's Instagram and documented in [docs/design/image-credits.md](docs/design/image-credits.md).
- Generated brand assets: `public/favicon.svg`, `public/icon.png`, `public/apple-icon.png` and per-locale Open Graph cards in `public/og/`.
- Vitest for pure logic and content integrity. No end-to-end framework is installed.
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
python3 scripts/fetch-fonts.py                # re-vendor webfonts
python3 scripts/fetch-and-optimize-images.py  # rebuild WebP photography
python3 scripts/generate-brand-assets.py      # favicon, icons, OG images
python3 scripts/generate-og.py                # per-locale OG cards only (alias)
node scripts/qa/browser-audit.mjs             # headless-browser QA against a running production build
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json`) is the source catalogue; `be.json` and `en.json` mirror its structure exactly.

**Content belongs in `messages/`.** Do not hardcode user-facing copy in components. Arrays and objects that describe content are read with `t.raw()` and typed locally. Brand names, the wordmark `MELL`, the descriptor `lounge bar` and decorative Latin labels are the only exceptions. Language-independent facts (phone, coordinates, hours, image dimensions, map URLs) live in `src/lib/site.ts` and `src/content/*`, not in the catalogues.

**Structure and styling.** One section per file in `src/components/sections/` with a CSS Module next to it. Compose shared primitives from `src/styles/components.css` (`.btn` variants, `.link-underline`, `.kicker`, `.mono`, `.hand`, `.muted`, `.tag`, `.sticker`, `.panel`, `.panel--paper`, `.rule`, `.display-title`, `.lead`, `.marquee`, photo classes `.photo-mono`/`.photo-warm`/`.photo-duotone` and surface scopes `.surface-paper`/`.surface-felt`) and layout utilities from `src/styles/base.css` (`.container`, `.section`, `.sr-only`, `.skip-link`); use the shared UI components from `src/components/ui/` and `src/components/brand/`. Reference design tokens from `src/styles/tokens.css`; never hardcode colours, type sizes, spacing or motion durations. Do not add raw hex values outside `src/styles/tokens.css` and generated assets.

**Pages.** Routes live under `src/app/[locale]/` — home and `play`, `menu`, `events`, `gallery`, `visit`. They use the shared `PageHero` for inner routes (kicker, display title, lead, framed photo with handwritten caption, optional aside). Every page exports localized metadata through `pageMetadata()` and appears in `src/app/sitemap.ts` via the `routes` list in `src/lib/site.ts`. Venue facts (phone, address, coordinates, hours) live in `src/lib/site.ts` and `src/content/venue.ts`; media manifests live in `src/content/media.ts`. Client JavaScript is limited to the header/mobile menu, the `Reveal` scroll-reveal wrapper and the gallery lightbox; the locale layout also emits schema.org `BarOrPub` JSON-LD from the same venue constants (address, geo, phone, hours, Instagram) with no customer data. Unknown routes and locales fall through to the localized 404 in `src/app/[locale]/not-found.tsx`. Adding a page means: route directory + one `h1` + catalogue namespace in all three locales + entry in `routes` + spec/QA update.

**Design rules — late-night collage.**

- Base palette: near-black billiard ink `#0a090b` (`--bg`), raised ink `#110f12` (`--bg-raised`), cream type `#f4ebdd` (`--fg`), billiard red `#d8232f` (`--accent`, used for red-cloth surfaces, markers and one primary action per view) and tungsten gold `#e9a13b` (`--gold`, used for labels, annotations and small signals). Venue photography may of course show the room's green cloth; the UI palette itself has no green or blue hues, no multi-hue gradients and no glow except the defined red/gold glows.
- Sections alternate ink surfaces (`--bg`, `--bg-raised`, `--bg-deep`) and one cream paper surface (`.panel--paper`, cream text on ink or ink text on inverted paper panels). Use semantic tokens, never raw hex values in components.
- Display headings use Unbounded (`.display-title`, `--font-display`) in uppercase with tight tracking; body copy uses Golos Text; handwritten annotations use Caveat; labels and data use JetBrains Mono. Do not substitute smooth system display fonts for Unbounded.
- Imagery is real venue photography, locally committed and visually inspected. The shared `Photo` component supplies the collage treatment — optional `tone` (`mono`/`warm`/`duotone`), `frame`, `tilt`, handwritten `caption` and `grain` — while frames rotate with hairline borders and coloured offset shadows. Never hotlink Instagram CDN URLs; never add stock photos or AI-generated imagery.
- Decorative vocabulary: starbursts, sticker chips, marquee strips, oversized indices (`01`–`04`), tape/annotation marks, halftone or grain overlays. Decorative SVG is `aria-hidden`.
- Motion is restrained: collage pieces float slowly, reveals fade in, marquee scrolls. Respect `prefers-reduced-motion`.
- The full reference — palette tables, type specimens, collage primitives and do/don't — is in `docs/design/` (visual language, typography, collage system, image credits).

**Accessibility.** Semantic landmarks, one `h1` per page, visible focus states, keyboard-operable mobile menu and gallery lightbox, WCAG AA contrast, `prefers-reduced-motion` respected. Do not remove the skip link. Photos have meaningful localized alt text. The mobile menu must stay `inert` when closed, close on Escape and return focus to its toggle; the gallery lightbox must be keyboard-operable with labelled controls and focus return.

**Performance.** No new runtime libraries for effects; use CSS and small client components. Preload only the core Cyrillic and Latin subsets (`unbounded-*`, `golos-text-*` in the locale layout). Avoid external requests: no CDN fonts, no analytics, no third-party scripts. Photography is pre-optimized WebP with intrinsic dimensions in `src/content/media.ts`; brand/OG assets are generated, never fetched at runtime.

**i18n.** Locale routing uses `localePrefix: 'always'`, default locale `ru`, `localeCookie: false` and `alternateLinks: true`. Add a key to all three catalogues at once and run `pnpm check:i18n`; the script enforces identical shape, array lengths, literal values, non-empty strings and ICU placeholders, and rejects leftover placeholder copy. Preserve ICU placeholders and array lengths across locales. Metadata must be locale-specific and include canonical + hreflang alternates. Translate labels, never venue facts.

**Security and privacy.** No cookies, analytics or server storage. The language lives in the URL; booking happens through `tel:` links and Instagram DMs. External links use `rel="noreferrer"`; no third-party embeds or map iframes. Never commit secrets; deployment credentials live outside the repository (see [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md)).

**Git.** Work is committed in **atomic, revertible commit blocks** in English: split multi-feature tasks into independent logical commits (for example: foundation, design system, pages/copy, photography, documentation) so any particular change can be discarded cleanly via `git revert <sha>`. Every commit must leave the codebase building and passing `pnpm check` on its own. Do not commit `.next`, `node_modules`, `.env*`, `.cache`, local screenshots or generated test output. In the orchestrated build, only the Lead runs commits.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits to `origin main` to trigger automatic Git-integrated production builds for `https://mell-lounge.vercel.app` (project `mell-lounge`, team `kuzminklk-projects`; launched 2026-12-10). Never print, log or commit Vercel tokens or deploy hooks. After deploying, wait for the deployment to reach `READY` and verify HTTP 200 responses across `/ru`, `/be`, `/en` and every route.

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
- `docs/decisions` — architecture decision records (context, decision, consequences, alternatives).
- [docs/design/README.md](docs/design/README.md) — visual language, typography, collage system, image credits.
- [docs/content/source-data.md](docs/content/source-data.md) and [docs/content/translation-notes.md](docs/content/translation-notes.md) — venue source data, translation policy and glossary.
- `docs/ops` — GitHub/Vercel deployment runbook.
- `docs/qa` — verification reports and production screenshots.

Keep documentation honest: mark behaviour as planned, implemented or verified, never record a QA result that was not measured, and fix or remove dead relative links. Update the relevant spec and add an ADR when changing behaviour, content policy, visual language or infrastructure.
