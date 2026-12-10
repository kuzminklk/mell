# 0002 — Message catalogues as the content source

Status: accepted
Date: 2026-12-10

## Context

The same long-form copy — venue story, game descriptions, menu categories, event formats, hours notes — appears in three languages across sections, cards, dialogs and metadata. The content is written from the venue's Instagram voice and will be edited after launch. Hardcoding Russian strings in components would make translation drift and fact fixes expensive.

## Decision

Keep every user-facing string or content array in `messages/{ru,be,en}.json`, accessed with `useTranslations`/`getTranslations` or `t.raw()` for arrays and objects. Russian is the source catalogue. Content-shaped data (experience cards, menu categories, event formats, gallery captions, hours labels) lives in the catalogues; only language-independent facts (IDs, URLs, phone, coordinates, hours numbers, image dimensions) live in TypeScript modules under `src/content` and `src/lib`. A parity script (`scripts/check-i18n.mjs`) enforces identical structure, array lengths, literal values, non-empty strings and ICU placeholders.

## Consequences

- Translators and editors work in one place; the parity script catches missing keys, changed array lengths, altered ICU placeholders and empty copy.
- Components are typed against local shapes for `t.raw()` results; there is no runtime schema validation.
- A structural content change requires updating all three catalogues at once, which is enforced by CI-style checks rather than trust.
- Large catalogues are loaded once per locale and bundled into the page; the current size is acceptable for a static site.
- Venue facts are deliberately not translated; labels around them are.

## Alternatives considered

- MDX files — better for long articles, worse for UI labels, structured arrays and parity checking.
- A headless CMS — unnecessary operational overhead and a privacy/data surface for a single venue site.
- Per-component translation files — more files and harder cross-locale parity.
