# Content policy

Status: implemented (v3 "Paper & Ink" build, 2026-12-14; v2 remains the live release until v3 is verified)
Owner: content
Related: [content documentation](../content) | [ADR 0002](../decisions/0002-message-catalogues-as-content.md)

## Problem

Three languages, a venue that publishes its life on Instagram and no internal content team. Without a written policy the catalogues drift, translations read like machine output, and invented facts (opening hours, prices, events) end up published as if they were true.

## Behaviour

1. **Russian is the source catalogue.** `messages/ru.json` is written first and in the venue's real voice — warm, playful, late-night, based on its own Instagram captions. `be.json` and `en.json` are natural adaptations of the Russian, not word-for-word translations.
2. **Every catalogue key exists in all three locales** with identical structure, array lengths and ICU placeholder names; `pnpm check:i18n` fails on divergence, empty strings or leftover `TODO`/`FIXME`/Lorem ipsum copy.
3. **English and Belarusian contain no untranslated Russian.** Brand names and the wordmark `MELL` may stay Latin/Russian as described below.
4. **No invented facts.** Address, phone, coordinates, opening hours and services come from verified public sources documented in [docs/content/source-data.md](../content/source-data.md). Confirmed data — including the Tuesday–Wednesday closure published by the venue itself — is encoded in `src/content/venue.ts` and rendered from the catalogues; remaining unconfirmed facts are flagged in that file and deliberately not claimed on the site.
5. **No invented prices.** The menu pages describe categories and dishes with an explicit "the full menu and prices are in the room and by phone" note; no price is displayed.
6. **No invented events.** `/events` describes formats (birthdays, corporate, tournaments, game nights) and the booking flow — never dated announcements.
7. **Brand and name handling.** The wordmark is `MELL`; the venue is «Mell» / "Mell lounge bar"; the descriptor `lounge bar` and decorative Latin labels are the only copy allowed outside the catalogues. The glossary lives in [docs/content/translation-notes.md](../content/translation-notes.md).
8. **Venue facts are language-independent data**, not translations: phone, `tel:` href, coordinates, map URLs, hours and image dimensions live in `src/lib/site.ts`, `src/content/venue.ts` and `src/content/media.ts`. Day labels are localized through `weekdays.*`; closed days render `common.closed` and the compact hours label is `common.openFrom`. Structured data uses the same constants.
9. **Photography** comes only from the venue's Instagram `@cafe_mell_loungebar`: a vetted set of source frames (2022 archive included where the old account watermark could be cropped) is committed locally as 24 optimized WebP originals and credited in [docs/design/image-credits.md](../design/image-credits.md). v3 derives the monochrome `ink` and `halftone` print reprints from these same originals with `scripts/generate-print.py` (48 files, ≤120 KiB each); the derivatives inherit the base credits and add no new photography. The v2 red/cream/halftone duotone set remains only as a deprecated compatibility fallback. Instagram CDN URLs are never referenced or hotlinked, and AI/key-art frames, promo graphics with baked text, social-video thumbnails and photos of minors are excluded.
10. **Numbers, phone and address** are formatted per the site's fixed conventions: phone `+375 33 992 44 44`, `tel:+375339924444`; address `ул. Зенитчики, 19Б, Волковыск` (`site.street` + `site.cityRu`); coordinates `53.153548, 24.458292`. The postal code is deliberately omitted because public sources disagree (`230415` vs `231892`) — see [docs/content/source-data.md](../content/source-data.md).
11. **Tone rules.** Russian is informal but not slangy; English avoids translated-Russian calques; Belarusian uses standard orthography (`ў`, `і`, `ё`, `’`). Em dashes and quotes follow each language's typography.
12. **Poster copy layer (additive).** The `poster.*` namespace carries the printed poster material — uppercase `: LABEL` annotations, stamp/table labels, CTA-bar words, eyebrow words and small print. It follows the poster grammar documented in [docs/content/translation-notes.md](../content/translation-notes.md): caps-first, short, no terminal punctuation; facts never live in poster strings; components add arrows and numbers themselves. It never replaces the long-form copy keys. v3 keeps **no new keys**: it reuses the existing layer more selectively, and keys the simplified v3 pages no longer render stay in all three catalogues on purpose.

## Content

- Catalogues: `messages/ru.json` (source), `messages/be.json`, `messages/en.json`.
- Facts and sources: [docs/content/source-data.md](../content/source-data.md), `src/content/venue.ts`, `src/lib/site.ts`.
- Translation glossary: [docs/content/translation-notes.md](../content/translation-notes.md).
- Photo credits: [docs/design/image-credits.md](../design/image-credits.md).
- Hours keys: `weekdays`, `common.openFrom`, `common.closed`, `common.hoursNote`, `visitPage.hours.*`, and the poster table labels `poster.hours.*`.
- Poster layer: `poster.shared.*`, `poster.<page>.*`, `poster.booking.*`, `poster.hours.*`, `poster.footer.*` (grammar in [docs/content/translation-notes.md](../content/translation-notes.md) §3); v3 renders the subset its components use.
- Mono print pipeline: `scripts/generate-print.py` — 24 bases × 2 variants (`ink`, `halftone`) under `public/images/print/`, derived from the credited originals. The v2 `scripts/generate-duotone.py` set is a deprecated compatibility fallback.

## Acceptance criteria

- [x] `pnpm check:i18n` passes (identical shape, lengths, literals, placeholders, no placeholders left).
- [x] No `TODO`, `FIXME` or Lorem ipsum strings remain in any catalogue.
- [x] Venue facts have a documented public source with retrieval dates.
- [x] Tuesday–Wednesday closure and weekday hours are encoded from the venue's own published schedule; the remaining open questions are listed as follow-ups in [docs/content/source-data.md](../content/source-data.md).
- [x] No prices or dated events are displayed anywhere in the UI.
- [x] The additive poster namespace passes catalogue parity and follows the documented poster grammar; v3 added no new catalogue keys.
- [x] Monochrome print derivatives are generated from the credited originals and need no separate credits (recorded in [docs/design/image-credits.md](../design/image-credits.md)).
- [ ] Native-speaker read-through of `be.json` and `en.json` (recorded in the [launch QA report](../qa/2026-12-10-launch.md)).
- [ ] Every used photograph appears in the credits file (checked before release).

## Out of scope

- Marketing campaigns, loyalty programme copy or a blog.
- User-generated content, reviews or testimonials (none are published; no third-party embeds).
- Prices, online menus with full dish lists or delivery ordering.

## Verification

```bash
pnpm check:i18n                          # catalogue parity and placeholder scan
pnpm test                                # content integrity tests (media, routes, venue constants)
python3 scripts/generate-print.py --check     # monochrome print derivatives match the manifest
```

Source-tracing and read-through notes are recorded in [docs/content/source-data.md](../content/source-data.md) and [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
