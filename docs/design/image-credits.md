# Image credits

Status: implemented (2026-12-10; v3 print note added 2026-12-14)
Owner: content
Related: [content policy](../specs/content-policy.md) · [visual language](README.md) · [source data](../content/source-data.md) · [ADR 0004](../decisions/0004-local-instagram-photography.md)

All photography on this site is genuine venue photography from Mell's own public
Instagram account, [`@cafe_mell_loungebar`](https://www.instagram.com/cafe_mell_loungebar).
No stock photos, no AI-generated imagery, no third-party game key art, no
Instagram CDN URLs are referenced or hotlinked. Photographs remain
© Mell / `@cafe_mell_loungebar` and are used editorially on the venue's own
website; they are not licensed for redistribution as stock.

## How the local WebP set is produced

- Script: [`scripts/fetch-and-optimize-images.py`](../../scripts/fetch-and-optimize-images.py).
- Sources: the git-ignored raw JPEG cache `.cache/ig/<post-code>_<media-index>.jpg`
  (saved from the public posts listed below). The raw cache is **not committed**.
- Deterministic processing: documented crop boxes, fixed exposure adjustments,
  resize to max 1200 px wide, WebP quality 82, no metadata. Stale generated files
  are deleted; the script also verifies that every asset is referenced by
  `src/content/media.ts` (`--check` verifies without writing).
- Intrinsic dimensions live in `src/content/media.ts` and must match the files.

```bash
# rebuild everything (sources must be in .cache/ig)
python3 scripts/fetch-and-optimize-images.py
# verify committed files + media.ts sync
python3 scripts/fetch-and-optimize-images.py --check
```

## Derived print reprints (v2 duotone → v3 monochrome)

### v3 "Paper & Ink" (current iteration, 2026-12-14)

The v3 print pipeline derives **monochrome** reprints from the same 24 committed
WebP originals listed in the table below: an **ink-on-paper duotone** and a
**coarse halftone** for each base. They keep the same Instagram post codes,
publication dates, crop boxes and exposure edits as the base file — they are
derivatives, not new photography, and need **no additional crediting or
licensing**. The red/cream duotones of v2 are retired from the layout.

**Confirmed v3 naming:** [`scripts/generate-print.py`](../../scripts/generate-print.py)
writes `public/images/print/<base>-ink.webp` (ink-on-paper duotone) and
`<base>-halftone.webp` (coarse newsprint dot screen) for all 24 committed bases
— 48 files, ≤120 KiB each, validated by `python3 scripts/generate-print.py
--check`. The `Photo` component serves them via `treatment="ink|halftone"`. The
v2 generator ([`scripts/generate-duotone.py`](../../scripts/generate-duotone.py),
`public/images/duotone/<base>-{red,cream,halftone}.webp`, 20 bases × 3) is
deprecated and kept only for the legacy `duotone` fallback. Rule for any
pre-baked derivative that becomes a committed asset: add **one row** to the
asset table with `derived from <base>.webp` in the scene/edits columns and keep
the base file's source post code and date; derivatives inherit the base photo's
cropping/watermark rules unchanged.

### Historical — v2 poster sheet (2026-12-10)

The v2 art direction (`docs/decisions/0007-poster-sheet-redesign-v2.md`) reprinted
selected photos as ink↔red and ink↔cream duotones plus a halftone variant, used by
the `Photo` component as `duotone="red|cream|halftone"`. Those reprints were
generated locally from the same 24 originals (20 bases × 3 variants, committed
under `public/images/duotone/`) and therefore inherited the credits of their base
file; none was a new source. This paragraph is kept for history only and can be
dropped together with the v2 pipeline once v3 is released.

## Asset table (24 files)

`GALLERY` order below is the order in `src/content/media.ts` and in
`galleryPage.items` (all three catalogues). `alt` / `caption` below summarise the
localized copy; the actual strings live in `messages/*.json`.

| File                   | Size (px) | Source post     | Date       | Scene                                                                                                                          | Edits                                                                                         | Used on                                                                                                                                             |
| ---------------------- | --------- | --------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-room.webp`       | 1200×608  | `Cg8uDRUIDJ2_2` | 2022-08-07 | Billiard hall with players during a master class; pool tables, yellow stools, neon wall sign                                   | Crop bottom 230 px removes the old baked account watermark; no other overlays                 | `HERO.room` / `HERO_IMAGE` (spare venue-wide visual)                                                                                                |
| `hero-billiard.webp`   | 1200×1600 | `DZJ_nNYKIDc_0` | 2026-06-04 | Guest playing on the red-felt pocket-billiard table; red table-football table in the foreground, green table in the background | None                                                                                          | Home hero main collage (`HERO.billiard`, alt from gallery item 0)                                                                                   |
| `hero-controller.webp` | 1200×801  | `DfHsmy7KE7F_0` | 2026-10-30 | White DualSense controller in warm bar light                                                                                   | None                                                                                          | Home hero small collage + `/play` PS5 block (`HERO.controller`, alt/caption from gallery item 8)                                                    |
| `hero-barista.webp`    | 1200×1600 | `DZ5P74oKQWM_0` | 2026-06-22 | Waiter in a black apron carrying a plate of appetizers                                                                         | None                                                                                          | Home hero small collage; `/visit` page hero (`HERO.barista`, alt/caption from gallery item 2)                                                       |
| `play-billiard.webp`   | 1200×1488 | `Ce0tT2PIzSs_0` | 2022-06-15 | Racked white pyramid balls and a cue on green cloth                                                                            | None                                                                                          | `/play` page hero (`PAGE.playBilliard`); home experiences card 01                                                                                   |
| `play-ps5.webp`        | 1200×1200 | `DYCR1kyikqP_0` | 2026-05-07 | Hands holding a DualSense controller in the venue                                                                              | None                                                                                          | Reserved PS5 visual (`PAGE.playPs5`); the `/play` PS5 block currently uses `HERO.controller`                                                        |
| `menu-burger.webp`     | 1000×1160 | `ChvQ7a8INnc_1` | 2022-08-26 | Burger, nuggets and fries on a board                                                                                           | Crop (240,560)–(1240,1720) removes the old top-left baked account watermark; brightness ×1.08 | `/menu` page hero, home menu teaser, `/menu` board (`PAGE.menuBurger`, alt from gallery item 5)                                                     |
| `menu-pasta.webp`      | 1200×1492 | `CjP-NSPIggS_1` | 2022-10-03 | Club sandwich with chicken and bacon on a wooden board                                                                         | None                                                                                          | Home menu teaser + `/menu` board (`PAGE.menuPasta`, alt from gallery item 4). Filename is a legacy key — the photo is a sandwich, not pasta         |
| `menu-drink.webp`      | 1200×1592 | `DZNPO-7ishL_4` | 2026-06-05 | Chocolate milkshake in a tall glass                                                                                            | None                                                                                          | Home menu teaser + `/menu` board (`PAGE.menuDrink`, alt from gallery item 7)                                                                        |
| `menu-dessert.webp`    | 1200×1592 | `DZNPO-7ishL_3` | 2026-06-05 | Berry dessert in a coupe glass                                                                                                 | None                                                                                          | Home menu teaser + `/menu` board (`PAGE.menuDessert`, alt from gallery item 6)                                                                      |
| `events-table.webp`    | 1200×608  | `Cg8uDRUIDJ2_2` | 2022-08-07 | Billiard hall with players, pool tables, yellow stools, red neon wall sign                                                     | Same crop as `hero-room` (bottom watermark removed)                                           | Home events teaser (`PAGE.eventsTable`, alt = `eventsPage.hero.caption`); same photo as gallery-04 used as the `/events` hero                       |
| `visit-entrance.webp`  | 1200×1208 | `ChZLaD-okvK_0` | 2022-08-18 | Red-lit hall with pool tables and the neon wall sign                                                                           | Crop bottom 350 px removes the baked account watermark; no overlay text remains               | Small framed photo in `/visit` info and home visit block; suitable as the `/visit` page hero (`PAGE.visitEntrance`, alt = `visitPage.address.note`) |
| `gallery-01.webp`      | 1200×1600 | `DZJ_nNYKIDc_0` | 2026-06-04 | Red-felt billiards table in the dark hall (same photo as `hero-billiard`)                                                      | None                                                                                          | `/gallery` page hero + `/play` billiards block (`GALLERY[0]`, items[0])                                                                             |
| `gallery-02.webp`      | 1200×1505 | `DaSnfc-qmyj_0` | 2026-07-02 | UNO cards and table games on a venue table                                                                                     | None                                                                                          | Gallery item 1                                                                                                                                      |
| `gallery-03.webp`      | 1200×1600 | `DZ5P74oKQWM_0` | 2026-06-22 | Waiter carrying a plate of appetizers (same photo as `hero-barista`)                                                           | None                                                                                          | Gallery item 2; `/visit` info photo; visit hero alt/caption source                                                                                  |
| `gallery-04.webp`      | 1200×608  | `Cg8uDRUIDJ2_2` | 2022-08-07 | Billiard hall with players during a master class (same photo as `events-table`)                                                | Crop bottom watermark                                                                         | Gallery item 3 → `/events` page hero                                                                                                                |
| `gallery-05.webp`      | 1200×1492 | `CjP-NSPIggS_1` | 2022-10-03 | Club sandwich with chicken and bacon (same photo as `menu-pasta`)                                                              | None                                                                                          | Gallery item 4 → home menu teaser alt                                                                                                               |
| `gallery-06.webp`      | 1000×1160 | `ChvQ7a8INnc_1` | 2022-08-26 | Burger, nuggets and fries (same photo as `menu-burger`)                                                                        | Crop + brightness ×1.08                                                                       | Gallery item 5 → home menu teaser alt                                                                                                               |
| `gallery-07.webp`      | 1200×1592 | `DZNPO-7ishL_3` | 2026-06-05 | Berry dessert in a coupe glass (same photo as `menu-dessert`)                                                                  | None                                                                                          | Gallery item 6                                                                                                                                      |
| `gallery-08.webp`      | 1200×1592 | `DZNPO-7ishL_4` | 2026-06-05 | Chocolate milkshake (same photo as `menu-drink`)                                                                               | None                                                                                          | Gallery item 7                                                                                                                                      |
| `gallery-09.webp`      | 1200×801  | `DfHsmy7KE7F_0` | 2026-10-30 | DualSense controller in warm light (same photo as `hero-controller`)                                                           | None                                                                                          | Gallery item 8 → home experiences card 02 alt                                                                                                       |
| `gallery-10.webp`      | 1200×1600 | `DZVTenQig9e_2` | 2026-06-08 | Bar craft: a hand holding a knife over an open flame                                                                           | None (source is a dark frame; no overlays)                                                    | Gallery item 9                                                                                                                                      |
| `gallery-11.webp`      | 1200×1600 | `DZVTenQig9e_5` | 2026-06-08 | Hands preparing a hookah in warm light                                                                                         | Brightness ×1.5, contrast ×1.05 (frame is very dark); no overlays                             | Gallery item 10 → home experiences card 04 (hookah and bar)                                                                                         |
| `gallery-12.webp`      | 1200×801  | `CiIRUk5oMG7_0` | 2022-09-05 | Guests in party dresses around the red table-football table                                                                    | None; the MELL neon on the wall is real venue décor, not an overlay                           | Gallery item 11 → home experiences card 03 (table football) + manifesto photo                                                                       |

`galleryPage.items` index → photo mapping (used by the frontend by index):
`0 → gallery-01`, `1 → gallery-02`, `2 → gallery-03`, `3 → gallery-04`,
`4 → gallery-05`, `5 → gallery-06`, `6 → gallery-07`, `7 → gallery-08`,
`8 → gallery-09`, `9 → gallery-10`, `10 → gallery-11`, `11 → gallery-12`.
Do not reorder `GALLERY` without updating `messages/{ru,be,en}.json` in the same
edit — indices `0`, `2`, `3`, `8`, `10` and `11` are reused by hero and
experience components and their alt/caption strings.

## What was excluded and why

| Source post / media                                                                                                                                  | Reason                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DgPycmGiGph_0`, `_1`, `_2`                                                                                                                          | Third-party game key art (GTA VI, EA Sports FC 27, EA Sports UFC 6 posters), no venue photography                                                                                                                                                         |
| `DgPycmGiGph_3`                                                                                                                                      | Promo graphic with baked Cyrillic text ("СБОРНИК В СТОЛ")                                                                                                                                                                                                 |
| `DZNPO-7ishL_0`                                                                                                                                      | Promo graphic with baked "NEW NEW NEW" text                                                                                                                                                                                                               |
| `DgpZZJTOGGn`                                                                                                                                        | Clip thumbnail with baked Cyrillic social overlay ("Наша администратор…") and a recognisable staff member; the clip itself is entertainment content, not venue photography                                                                                |
| `DfsLzMFqeft`                                                                                                                                        | Baked "NOW OPEN 14:00–02:00" social overlay over the billiard table                                                                                                                                                                                       |
| `DdOz4vjqG2j`, `DgJ3ZmrIyJf`, `DgM5a9kIpBP`, `DgSdfydok3K`, `Dgb5_jCoKAX`, `DdHM0y5quBq`, `DbP-KtnqeOz`, `DakliE-KCAY`, `Dfu4sTWx5DK`, `DY9dpiIqcUH` | Social video thumbnails with baked captions/quizzes or 480 px thumbnails; frames were reviewed, the clean 720 px frames were not needed once real stills were found                                                                                       |
| `C48ZTyWoYEE`, `CjXyEqoozDh`, `CgO075SIT7D`, `DV58-erCkgV`, `CjGVthGI31R`, `Cg8uDRUIDJ2_0`, `Cg8uDRUIDJ2_1`                                          | Photos of identifiable minors (children's parties/team post). Excluded regardless of quality — no minors on the site                                                                                                                                      |
| Older 2022–2023 photos not listed above                                                                                                              | Baked account watermark, low resolution or outdated branding. Three watermark-free / cropped 2022 archive photos are used (hero-room/events-table, visit-entrance, gallery-12, play-billiard, menu-burger, menu-pasta) and their dates are recorded above |

## Notes on the 2022–2023 archive photos

Six of the shipped photos predate the current brand identity (2022–2023). They
show the real venue hall — red light, pool/billiard tables, the neon wall sign —
and the old diagonal "MELL ©" account watermark was cropped out of the four that
had it (`hero-room`, `events-table`, `visit-entrance`, `menu-burger`/`gallery-06`).
Everything else was shot in 2026. If the owner supplies a current photo set, the
2022 archive images are the first to replace; the script keeps them isolated in
the `ASSETS` list so that is a one-line-per-photo change.

## Alt text and captions

Every photo rendered by the site gets a localized `alt` (factual description) from
`messages/*.json` — `galleryPage.items[i].alt` for the gallery and hero/experience
photos, `galleryPage.items[i].caption` for the handwritten captions,
`play.hero.caption` / `menuPage.hero.caption` / `eventsPage.hero.caption` for the
inner page heroes, and `visitPage.address.note` for the small visit photo. When a
photo changes, its alt/caption must be updated in all three catalogues at once;
`pnpm check:i18n` guarantees the structure stays in sync.
