# Documentation

Working documentation for the Mell lounge-bar website. It covers what the site must do, why it is built the way it is, how it looks, where the content and facts come from, how it is deployed and how it was verified.

| Folder                 | Contents                                                        |
| ---------------------- | --------------------------------------------------------------- |
| [specs](specs)         | Feature specifications and acceptance criteria                  |
| [decisions](decisions) | Architecture decision records (context, decision, consequences) |
| [design](design)       | Visual language, typography, collage system, image credits      |
| [content](content)     | Venue facts, sources, translation policy and glossary           |
| [ops](ops)             | Vercel deployment runbook                                       |
| [qa](qa)               | Verification reports and production screenshots                 |

Documentation is written in English. User-facing copy lives in [`messages`](../messages). Start with [../AGENTS.md](../AGENTS.md) for day-to-day conventions.

## Reading order for a new contributor

1. [../README.md](../README.md) — what the project is and how to run it.
2. [../AGENTS.md](../AGENTS.md) — stack, commands and conventions.
3. [specs/site-structure.md](specs/site-structure.md) — the six routes and how the site is organised.
4. [specs/i18n-and-seo.md](specs/i18n-and-seo.md) — three locales, catalogues and metadata.
5. [specs/visual-language.md](specs/visual-language.md) — the late-night collage direction, then the details in [design/visual-language.md](design/visual-language.md), [design/collage-system.md](design/collage-system.md) and [design/image-credits.md](design/image-credits.md).
6. [specs/content-policy.md](specs/content-policy.md) and [content/source-data.md](content/source-data.md) — how copy and facts are written and where they come from.
7. [specs/booking-and-contact.md](specs/booking-and-contact.md) — phone and Instagram booking, no backend.
8. [specs/accessibility.md](specs/accessibility.md) — WCAG AA acceptance criteria.
9. [decisions/0001-nextjs-app-router.md](decisions/0001-nextjs-app-router.md) — why the stack is what it is.
10. [ops/vercel-deployment.md](ops/vercel-deployment.md) — how releases work.
11. [qa/2026-12-10-launch.md](qa/2026-12-10-launch.md) — what was verified before launch.

## How to add a page or change behaviour

1. Update or add a spec in [specs](specs) first — behaviour, content keys and acceptance criteria.
2. If the change affects the art direction, content policy or infrastructure, add an ADR in [decisions](decisions).
3. Implement, then extend the [QA report](qa) with the verification that proves the new criteria.
4. Keep every link relative and resolvable; never document planned files as if they already exist.
