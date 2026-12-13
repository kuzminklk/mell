# Documentation

Working documentation for the Mell lounge-bar website. It covers what the site must do, why it is built the way it is, how it looks, where the content and facts come from, how it is deployed and how it was verified.

The current visual system is the **v3 "Paper & Ink" monochrome paper-collage print world** (ADR 0008), released and verified on 2026-12-14 (deployment `dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX`, application commit `f9db35b`) and live at <https://mell-lounge.vercel.app>. It supersedes the v2 printed poster sheet (ADR 0007) and the original late-night-collage surface (ADR 0003).

| Folder                 | Contents                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| [specs](specs)         | Feature specifications and acceptance criteria                                                  |
| [decisions](decisions) | Architecture decision records (context, decision, consequences)                                 |
| [design](design)       | v3 "Paper & Ink" visual language, reference analysis, typography, collage system, image credits |
| [content](content)     | Venue facts and sources, poster copy grammar, translation policy and glossary                   |
| [ops](ops)             | Vercel deployment runbook                                                                       |
| [qa](qa)               | Verification reports and production screenshots                                                 |

Documentation is written in English. User-facing copy lives in [`messages`](../messages). Start with [../AGENTS.md](../AGENTS.md) for day-to-day conventions.

## Reading order for a new contributor

1. [../README.md](../README.md) — what the project is and how to run it.
2. [../AGENTS.md](../AGENTS.md) — stack, commands and conventions.
3. [specs/site-structure.md](specs/site-structure.md) — the six routes, the poster shell and the localized 404.
4. [specs/i18n-and-seo.md](specs/i18n-and-seo.md) — three locales, long-form + poster catalogues and metadata.
5. [specs/visual-language.md](specs/visual-language.md) — the v3 "Paper & Ink" direction and its element budgets, then the details in [design/reference-analysis.md](design/reference-analysis.md), [design/visual-language.md](design/visual-language.md), [design/typography.md](design/typography.md) and [design/collage-system.md](design/collage-system.md), plus the designer's [ADR-0008 input notes](design/adr-0008-input.md).
6. [specs/content-policy.md](specs/content-policy.md), [content/source-data.md](content/source-data.md) and [content/translation-notes.md](content/translation-notes.md) — how copy and facts are written and where they come from, including the poster copy grammar.
7. [specs/booking-and-contact.md](specs/booking-and-contact.md) — phone and Instagram booking, no backend.
8. [specs/accessibility.md](specs/accessibility.md) — WCAG AA acceptance criteria for the monochrome print layout.
9. [decisions/0008-monochrome-paper-ink-v3.md](decisions/0008-monochrome-paper-ink-v3.md) — why v3 "Paper & Ink" exists; [decisions/0007-poster-sheet-redesign-v2.md](decisions/0007-poster-sheet-redesign-v2.md) is the v2 record; then [decisions/0001-nextjs-app-router.md](decisions/0001-nextjs-app-router.md) for the stack.
10. [ops/vercel-deployment.md](ops/vercel-deployment.md) — how releases work.
11. [qa/2026-12-10-launch.md](qa/2026-12-10-launch.md) — what was verified for the v1/v2 releases and for v3.

## How to add a page or change behaviour

1. Update or add a spec in [specs](specs) first — behaviour, content keys and acceptance criteria.
2. If the change affects the art direction, content policy or infrastructure, add an ADR in [decisions](decisions); the visual contract lives in [design/collage-system.md](design/collage-system.md), and the v3 element budgets in [specs/visual-language.md](specs/visual-language.md) are hard limits.
3. Implement, then extend the [QA report](qa) with the verification that proves the new criteria.
4. Keep every link relative and resolvable; never document planned files as if they already exist.
