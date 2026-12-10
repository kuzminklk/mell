# Venue source data

Status: verified against primary sources on **2026-12-10** (Europe/Minsk, UTC+3)
Owner: content
Related: [content policy](../specs/content-policy.md) · [translation notes](translation-notes.md) · [image credits](../design/image-credits.md)

This file records where every venue fact on the site comes from, what is
confirmed and what is still unconfirmed. `src/lib/site.ts` (phone, address line,
coordinates, map URLs) and `src/content/venue.ts` (hours, games) must match this
document; user-facing copy in `messages/` must not invent anything beyond it.

## 1. Venue identity

| Item                       | Value                                                                                                                                | Evidence                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Name                       | **Mell** (also "Cafe Mell", "MELL Lounge Bar", "Мелл", "Клуб MELL")                                                                  | Own Instagram profile `CAFE MELL \| LOUNGE BAR \| ВОЛКОВЫСК`; posts use all variants |
| Category (Instagram)       | Party Entertainment Service                                                                                                          | Instagram profile `category_name`                                                    |
| Instagram                  | [`@cafe_mell_loungebar`](https://www.instagram.com/cafe_mell_loungebar)                                                              | Public profile; `sameAs` on Restaurant Guru                                          |
| Instagram bio (2026-12-10) | "Твое любимое заведение в городе / 🎮 PS5 / 🎱 Русский и американский бильярд / ⚽️ Настольный футбол / 📞 Бронь стола +375339924444" | Profile snapshot via Composio MCP                                                    |
| Followers                  | 4 142 (snapshot)                                                                                                                     | Profile snapshot; not published on the site                                          |
| Opened                     | July 2022 (test mode from 2022-07-01; "2 года" post on 2024-07-18)                                                                   | Instagram posts `CfWf6UGIi7w` (2022-06-28), `C9kvTnPoqt6` (2024-07-18)               |
| City                       | Volkovysk, Grodno region, Belarus                                                                                                    | Instagram location field "Volkovysk"; listings below                                 |

The marketing line "Твоё любимое заведение в городе" is the venue's own bio, so
it is used as the home-hero tagline. "Бильярд — это шахматы в движении" is a
verbatim sentence from post `DdqX5ysqxIc` (2026-09-24) and is used as the
manifesto quote, credited to "our Instagram".

## 2. Address, phone, coordinates — confirmed

| Fact           | Confirmed value                                          | Confirmed by                                                                                                                                                                                       |
| -------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Street address | **ул. Зенитчиков, 19Б, Волковыск**                       | Own IG posts `DZ5P74oKQWM` (2026-06-22), `DgJ3ZmrIyJf` (2026-11-25), `DgPycmGiGph` (2026-11-27), older `CjXyEqoozDh` (2022-10-06) and others; OpenStreetMap node "Mell (Мелл)" at 19Б; spr.by card |
| Phone          | **+375 33 992 44 44** (`tel:+375339924444`)              | Own IG bio and every booking post; spr.by; Restaurant Guru JSON-LD                                                                                                                                 |
| Coordinates    | **53.153548, 24.458292**                                 | Restaurant Guru JSON-LD `geo`; OSM venue node is 53.1536163, 24.4582732 (~8 m apart — same building)                                                                                               |
| Map links      | Google, Yandex, OpenStreetMap built from the coordinates | `src/lib/site.ts`                                                                                                                                                                                  |

### Address conflicts (resolved)

- **"ул. Зенитчиков, 21А"** appears in the municipal listing
  [volkovysk.by/rayon/obschepit](https://volkovysk.by/rayon/obschepit)
  ("Клуб «MELL»") and comes from the printed booklet _«Кафе, бары, столовые и
  другие заведения питания. Волковысский район»_. It contradicts the venue's own
  Instagram posts (19Б), OSM and spr.by. The site uses **19Б**; the 21А entry is
  treated as an outdated/adjacent-building listing.
- **Postal code**: Restaurant Guru JSON-LD says `230415`, OpenStreetMap says
  `231892` for the same building; the two disagree and no official postal source
  could be read cheaply, so **the site omits the postal code** (address line is
  "ул. Зенитчиков, 19Б, Волковыск"). Re-add only after checking with Belpost or
  the owner.

## 3. Opening hours — confirmed (Tue/Wed closed)

The venue's own Instagram published the schedule explicitly in post
[CvPTKuKIB01](https://www.instagram.com/p/CvPTKuKIB01/) (2023-07-28):

> Режим работы — Понедельник с 14.00 до 23.00 · Вт-ср — выходной · Четверг с
> 14.00 до 00.00 · Пятница с 14.00 до 02.00 · Суббота с 14.00 до 02.00 ·
> Воскресенье с 14.00 до 00.00

Two independent listings published on **2026-09-21** and later still show the
same schedule, including the Tuesday–Wednesday closure:

| Day       | Hours       | spr.by (2026-09-21) | Restaurant Guru JSON-LD (2026-12-10) | Venue IG (2023-07-28) |
| --------- | ----------- | ------------------- | ------------------------------------ | --------------------- |
| Monday    | 14:00–23:00 | 14:00–23:00         | 14:00–23:00                          | 14:00–23:00           |
| Tuesday   | **closed**  | выходной            | omitted (= closed)                   | Вт-ср — выходной      |
| Wednesday | **closed**  | выходной            | omitted (= closed)                   | Вт-ср — выходной      |
| Thursday  | 14:00–00:00 | 14:00–00:00         | 14:00–00:00                          | 14:00–00:00           |
| Friday    | 14:00–02:00 | 14:00–02:00         | 14:00–02:00                          | 14:00–02:00           |
| Saturday  | 14:00–02:00 | 14:00–02:00         | 14:00–02:00                          | 14:00–02:00           |
| Sunday    | 14:00–00:00 | 14:00–00:00         | 14:00–00:00                          | 14:00–00:00           |

Historical note: a 2022-11-01 post (`CkbZObsr2Fb`) says "ждем вас в среду с
16.00 до 23.00", and a 2022-08-11 post (`ChHMJRSI-Si`) says "сегодня с 14.00 до
00.00" — the schedule changed over time. The current schedule above is the latest
published one; still worth a 10-second confirmation call with the owner before
any campaign that depends on it.

This is encoded in `src/content/venue.ts` as `{closed: true}` for Tuesday and
Wednesday (rendered with `common.closed`), and the compact label
`common.openFrom` reads "Пн, Чт–Вс с 14:00" / "Пн, Чц–Нд з 14:00" / "Mon,
Thu–Sun from 14:00".

## 4. Services — confirmed by the venue's own channels

| Service           | Detail                                                                                                                                                                                                      | Evidence                                                                                                                                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Russian billiards | Russian pyramid; the venue hosted the II open Russian-billiards tournament "Комбинированная пирамида"                                                                                                       | IG `DDWlU9KKxJs` (2024-12-09); `DdqX5ysqxIc` (2026-09-24) "Русский или американский — выбирайте стиль"                                                                                                                                    |
| American pool     | Tables and American pool sets are photographed and offered                                                                                                                                                  | IG `CY3YyuQI6bI` (2022-01-18), `DdqX5ysqxIc` (2026-09-24)                                                                                                                                                                                 |
| Cloth colours     | Both **red and green** cloth are visible in the venue's own photos                                                                                                                                          | `DZJ_nNYKIDc` (red table, 2026-06-04), `DdqX5ysqxIc` / `Ce0tT2PIzSs` (green tables) — copy says "red and green cloth" and does not pair a colour with a discipline                                                                        |
| Tables            | Two billiard tables (red + green) are visible in the 2026 hall photos; historical 2022–2023 photos of the same hall show more tables, so the count is treated as provisional and is **not claimed in copy** | `DZJ_nNYKIDc` (2026), `Cg8uDRUIDJ2` (2022)                                                                                                                                                                                                |
| PlayStation 5     | Contemporary library: **GTA VI**, **EA Sports FC 27**, **EA Sports UFC 6**                                                                                                                                  | IG `DgPycmGiGph` (2026-11-27) and `Dgmirm_OT-n` (2026-12-06)                                                                                                                                                                              |
| Table football    | Red "kicker" table, called "наш кикер"                                                                                                                                                                      | IG `DgPycmGiGph` ("...и наш кикер", 2026-11-27); red kicker in `DZJ_nNYKIDc` (2026) and `CIRUk5oMG7` (2022)                                                                                                                               |
| Hookah            | Listed as a venue feature; photos show it being prepared                                                                                                                                                    | Restaurant Guru features "кальян" (2026-12-10); IG `CjXyEqoozDh` (2022-10-06) "Кальяны по акции"; photo `DZVTenQig9e_5` (2026)                                                                                                            |
| Kitchen           | Draniki, burgers (incl. "Шеф-бургер", "Ай-да чизбургер"), pizza, pasta, meat/ sausages, mushrooms, desserts; seasonal SUMMER SPECIAL MENU                                                                   | Restaurant Guru menu tags (драники, бургеры, пицца, мясо, колбаски, грибы, бекон, свинина); IG `CwVIDVRoZoy`, `CpClLyDoL5I` (burgers), `ChvQ7a8INnc`/`CgO075SIT7D` (2022 food photos), `DY9dpiIqcUH` (pasta), `DZNPO-7ishL` (summer menu) |
| Bar               | Beer, lemonades, coffee, milkshakes, tea, cocktails                                                                                                                                                         | Restaurant Guru drink tags (пиво, лимонад, кофе, молочный коктейль, чай); IG `DZNPO-7ishL_4` (milkshake), `CjXyEqoozDh` (cocktails), `DVGDP5sigK-` (2026-02-23 cocktails)                                                                 |
| Booking channels  | Phone call and Instagram DM only (no online booking)                                                                                                                                                        | Every IG post: "Бронь столов по номеру +375 33 992 44 44"; bio; no booking widget anywhere                                                                                                                                                |
| Celebrations      | Birthdays, children's parties with animator, New Year parties                                                                                                                                               | IG `C4_AM-OICcP`/`C48ZTyWoYEE` (2024-03-25), `C9kvTnPoqt6` (2024-07-18), `DShzi8nCnQW`/`DSfEHmjimg5` (2025-12)                                                                                                                            |
| Tournaments       | Open Russian-billiards tournaments and master classes                                                                                                                                                       | IG `DDWlU9KKxJs` (2024-12-09 results), `Cg8uDRUIDJ2` (2022-08-07 master class announcement)                                                                                                                                               |

## 5. Confirmed vs unconfirmed

| Status                                   | Fact                                                                                                                                                                                                        | Note                                                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| ✅ Confirmed                             | Address 19Б, phone, coordinates, Instagram, Tue/Wed closed, Mon/Thu/Fri/Sat/Sun hours                                                                                                                       | Multiple independent sources, see above                                                      |
| ✅ Confirmed                             | Russian billiards + American pool; red and green cloth; PS5 with GTA VI / FC 27 / UFC 6; red kicker table; hookah; kitchen and bar categories; phone/Instagram booking; birthdays and billiards tournaments | Venue's own Instagram + listing features                                                     |
| ✅ Confirmed                             | Venue opened July 2022 in Volkovysk                                                                                                                                                                         | IG posts                                                                                     |
| ⚠️ Unconfirmed (not claimed on the site) | Exact number of billiard tables today (2 visible in 2026 photos, more visible in 2022–2023 photos)                                                                                                          | Copy avoids table counts; `venue.ts` keeps `tables: 2` only as descriptive data              |
| ⚠️ Unconfirmed (not claimed)             | Postal code 230415 (Restaurant Guru) vs 231892 (OSM)                                                                                                                                                        | Omitted from address copy                                                                    |
| ⚠️ Unconfirmed (not claimed)             | Whether table tennis is still available — a 2024-05-06 post mentions "бильярд и настольный теннис", while the current bio and 2026 posts only mention table football                                        | Not on the site                                                                              |
| ⚠️ Unconfirmed (not claimed)             | Takeaway ("еда навынос") and outdoor seating ("на свежем воздухе") listed by Restaurant Guru; a 2022 post mentions the terrace                                                                              | Not on the site; ask the owner before adding                                                 |
| ⚠️ Unconfirmed (not claimed)             | "Up to 4 PS5 players" and "first to 5 goals" (former scaffold copy)                                                                                                                                         | Removed from copy in favour of the venue's own wording ("дуэли с друзьями", "наш кикер")     |
| 🚫 Deliberately not published            | Restaurant Guru rating 3.1/52, review texts, follower counts, likes                                                                                                                                         | Reviews/social proof are not part of the site (see content policy)                           |
| 🚫 Deliberately not published            | Prices, dish counts, dated events, "счастливые часы"                                                                                                                                                        | No verified price list exists; content policy forbids invented prices/events                 |
| 🚫 Deliberately not published            | The former chef's farewell announcement (`DZVTenQig9e`, 2026-06-08)                                                                                                                                         | Private/staff news; only three food/hookah stills from that carousel are used as photography |

## 6. Sources and retrieval log

All web sources retrieved **2026-12-10** (Europe/Minsk). Instagram data was read
through a Composio MCP read-only integration for the public account
`@cafe_mell_loungebar`: profile snapshot plus 90 public posts with media
dimensions and captions, paginated back to the account's first post
(2022-01-07). The raw post JSON and JPEG cache are local only (`.cache/`, git
ignored) — see [image credits](../design/image-credits.md).

| Source                             | URL                                                                                                                          | Used for                                                                                                                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instagram profile + 90 posts       | <https://www.instagram.com/cafe_mell_loungebar> (via Composio MCP)                                                           | Name, bio, address, phone, services, games, hours post, photography                                                                                              |
| spr.by organisation card           | <https://www.spr.by/branches/kafe-mell-v-volkovyske/>                                                                        | Address 19Б, phone, full weekday schedule including Tue/Wed closed (card updated 2026-09-21)                                                                     |
| Restaurant Guru venue page         | <https://restaurantguru.ru/Mell-Vawkavysk>                                                                                   | JSON-LD: address (19Б, postal 230415), geo, phone, opening hours (Tue/Wed omitted = closed), rating (not published)                                              |
| Restaurant Guru menu/features page | <https://restaurantguru.ru/Mell-Vawkavysk/menu>                                                                              | Kitchen/bar/hookah category features (драники, бургеры, пицца, грибы, колбаски, пиво, лимонад, кофе, молочный коктейль, чай), "еда навынос", "на свежем воздухе" |
| volkovysk.by cafe listing          | <https://volkovysk.by/rayon/obschepit>                                                                                       | Independent hours copy; conflict "Клуб «MELL», ул. Зенитчиков, 21А" (old booklet data)                                                                           |
| volkovysk.gov.by booklet PDF       | <https://volkovysk.gov.by/uploads/files/buklet.pdf>                                                                          | Referenced by volkovysk.by as the source of the 21А/21A-era listing; the PDF itself was not machine-readable in this environment                                 |
| OpenStreetMap / Nominatim          | <https://www.openstreetmap.org/node/14377194326> · <https://nominatim.openstreetmap.org/reverse?lat=53.153548&lon=24.458292> | Address 19Б at the coordinates, postcode 231892, "Mell (Мелл)" venue node                                                                                        |
| Yandex Maps / Google Maps listings | not directly readable (JS-rendered)                                                                                          | **Not used as evidence.** Coordinates/address were confirmed without them                                                                                        |

## 7. Facts encoded in code

| File                           | Fact                                                                                                                                |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/site.ts` (Lead-owned) | Phone, `tel:` href, address line, coordinates, map URLs, Instagram URL/handle, city                                                 |
| `src/content/venue.ts`         | Weekday hours with `closed: true` for Tue/Wed; billiards formats/cloth colours; PS5 console; table-football flag                    |
| `src/content/media.ts`         | Local WebP manifest and intrinsic dimensions                                                                                        |
| `messages/*.json`              | All user-facing labels and copy; day labels under `weekdays`, "closed" under `common.closed`, compact hours under `common.openFrom` |

## 8. Follow-ups for the owner (not blockers for launch)

1. Confirm the Tue/Wed closure and the exact closing times in writing (10-second
   phone call) — everything currently relies on the latest published schedule.
2. Provide the postal code (or confirm it should stay omitted).
3. Confirm whether table tennis, takeaway and the summer terrace are current
   offerings — they are true historically but are not claimed on the site.
4. Provide a real price list and the owner's preferred photo set when available;
   both are listed as "to-dos" in the README.
5. Confirm the exact number of billiard tables and PS5 controllers if we ever want
   to state it in copy.
