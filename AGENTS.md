# AGENTS.md

## Goal

Maintain and extend **Mell** — a trilingual (ru, be, en) website for a lounge bar and billiard club in Volkovysk, Belarus. It presents the venue's experiences (Russian and American billiards on red felt, PlayStation 5, table football, hookah, kitchen, bar), its story, photography and booking channels. It is a statically rendered multi-page site with no backend, no customer data storage, no cookies and no analytics.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- next-intl 4 for locale routing, metadata and message catalogues.
- Hand-written CSS Modules and CSS custom properties. No Tailwind, no UI kit, no animation libraries.
- Self-hosted webfonts in `public/fonts` (Unbounded display, Golos Text body, Caveat annotations, JetBrains Mono labels), vendored by `scripts/fetch-fonts.py`.
- Local WebP photography in `public/images`, sourced from the venue's Instagram and documented in [docs/design/image-credits.md](docs/design/image-credits.md).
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
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits, README, AGENTS and all documentation are English. Russian (`messages/ru.json`) is the source catalogue; `be.json` and `en.json` mirror its structure exactly.

**Content belongs in `messages/`.** Do not hardcode user-facing copy in components. Arrays and objects that describe content are read with `t.raw()` and typed locally. Brand names, the wordmark `MELL`, the descriptor `lounge bar` and decorative Latin labels are the only exceptions.

**Structure and styling.** One section per file in `src/components/sections/` with a CSS Module next to it. Compose shared primitives from `src/styles/components.css` (`.btn`, `.kicker`, `.sticker`, `.tag`, `.panel`, `.mono`, `.hand`, `.container`, `.section`, `.marquee`). Reference design tokens from `src/styles/tokens.css`; never hardcode colours, type sizes, spacing or motion durations.

**Pages.** Routes live under `src/app/[locale]/` — home and `play`, `menu`, `events`, `gallery`, `visit`. They use the shared `PageHero` for inner routes. Every page exports localized metadata through `pageMetadata()` and appears in `src/app/sitemap.ts` via the `routes` list in `src/lib/site.ts`. Venue facts (phone, address, coordinates, hours) live in `src/lib/site.ts` and `src/content/venue.ts`; media manifests live in `src/content/media.ts`.

**Design rules — late-night collage.**

- Base palette: near-black billiard ink `#0a090b` (`--bg`), raised ink `#110f12` (`--bg-raised`), cream type `#f4ebdd` (`--fg`), billiard red `#d8232f` (`--accent`, used for felt, markers and one primary action per view) and tungsten gold `#e9a13b` (`--gold`, used for labels, annotations and small signals). **No green, no blue, no multi-hue gradients, no soft glow except the defined red/gold glows.**
- Sections alternate ink surfaces (`--bg`, `--bg-raised`, `--bg-deep`) and one cream paper surface (`--raw-cream` text on ink or inverted paper panels). Use semantic tokens, never raw hex values in components.
- Display headings use Unbounded (`.display-title`, `--font-display`) in uppercase with tight tracking; body copy uses Golos Text; handwritten annotations use Caveat; labels and data use JetBrains Mono. Do not substitute smooth system display fonts for Unbounded.
- Imagery is real venue photography, locally committed and visually inspected: rotated frames with hairline borders, red offset shadows, grain overlay. Never hotlink Instagram CDN URLs; never add stock photos.
- Decorative vocabulary: starbursts, sticker chips, marquee strips, oversized indices (`01`–`04`), tape/annotation marks, halftone or grain overlays. Decorative SVG is `aria-hidden`.
- Motion is restrained: collage pieces float slowly, reveals fade in, marquee scrolls. Respect `prefers-reduced-motion`.

**Accessibility.** Semantic landmarks, one `h1` per page, visible focus states, keyboard-operable mobile menu and gallery lightbox, WCAG AA contrast, `prefers-reduced-motion` respected. Do not remove the skip link. Photos have meaningful localized alt text.

**Performance.** No new runtime libraries for effects; use CSS and small client components. Preload only the core Cyrillic and Latin subsets. Avoid external requests: no CDN fonts, no analytics, no third-party scripts. Photography is pre-optimized WebP.

**i18n.** Locale routing uses `localePrefix: 'always'`, default locale `ru`. Add a key to all three catalogues at once and run `pnpm check:i18n`. Preserve ICU placeholders and array lengths across locales. Metadata must be locale-specific and include canonical + hreflang alternates.

**Security and privacy.** No cookies, analytics or server storage. The language lives in the URL; booking happens through `tel:` links and Instagram DMs. Never commit secrets; deployment credentials live outside the repository.

**Git.** Work is committed in **atomic, revertible commit blocks** in English: split multi-feature tasks into independent logical commits (for example: foundation, design system, pages/copy, photography, documentation) so any particular change can be discarded cleanly via `git revert <sha>`. Every commit must leave the codebase building and passing `pnpm check` on its own. Do not commit `.next`, `node_modules`, `.env*`, `.cache`, local screenshots or generated test output.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md): push verified commits to `origin main` to trigger automatic Git-integrated production builds. Never print, log or commit tokens. After deploying, wait for the deployment to reach `READY` and verify HTTP 200 responses across `/ru`, `/be`, `/en` and every route.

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

- `docs/specs` — behaviour and acceptance criteria for each feature.
- `docs/decisions` — architecture decision records (context, decision, consequences).
- `docs/design` — visual language, typography, collage system, image credits.
- `docs/content` — translation policy, glossary, source data and venue facts.
- `docs/ops` — GitHub/Vercel deployment runbook.
- `docs/qa` — verification reports and production screenshots.

Update the relevant spec and add an ADR when changing behaviour, content policy, visual language or infrastructure.
