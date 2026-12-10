# Translation notes

Status: implemented (2026-12-10)
Owner: content
Related: [content policy](../specs/content-policy.md) · [source data](source-data.md) · [i18n spec](../specs/i18n-and-seo.md)

The site is written in three languages that must read as if they were written
natively, not translated: **Russian** (source), **Belarusian** and **English**.
This file is the glossary and the tone contract for all three catalogues.

## 1. Workflow

1. Russian (`messages/ru.json`) is the source catalogue and must be written first,
   in the venue's real voice (see [source data](source-data.md) for the authentic
   Instagram captions the copy builds on).
2. Belarusian (`messages/be.json`) and English (`messages/en.json`) are natural
   adaptations of the Russian — same information, same tone, **not** word-for-word.
3. A key exists in all three files with identical structure, array lengths and
   ICU placeholders. Run `pnpm check:i18n` after any change; it fails on shape
   drift, empty strings and leftover placeholder copy.
4. Venue facts are not translation: phone, `tel:` href, coordinates, map URLs,
   opening hours and image dimensions live in `src/lib/site.ts`,
   `src/content/venue.ts` and `src/content/media.ts`. The only translated venue
   facts are the labels around them (day names, "closed", address words).
5. Never publish an unconfirmed fact in any language. If the Russian changes a
   fact, all three catalogues change in the same commit-worthy edit.

## 2. Tone rules

- **Warm, playful, late-night, specific.** The venue is a social billiards room,
  not a sports hall and not a fine-dining restaurant. Leave room for a joke; avoid
  corporate filler ("уютная атмосфера", "широкий ассортимент", "we strive for
  excellence" → replace with something concrete).
- **Concrete nouns beat adjectives.** "Красное и зелёное сукно, кикер и
  разговоры до закрытия" is better than "незабываемая атмосфера". Mention real
  things: red and green cloth, the cue, the kicker table, the DualSense, draniki,
  the neon, the bar.
- **Second person.** The venue's own slogan "Твоё любимое заведение в городе"
  keeps its singular `ты`-possessive as a brand line. All other copy addresses
  guests collectively and politely: RU `вы`-forms ("Играйте…", "Приходите…",
  "Забронируйте…"), BE `вы`-forms, EN neutral "you".
- **No prices, no dated events, no reviews.** Menu copy describes categories and
  dishes; the full menu and prices are "in the venue and by phone". Events are
  formats, never announcements. There are no testimonials.
- **Em dashes and typography.** RU/BE use `—` with spaces; EN uses `—` with
  spaces too, but prefers shorter sentences. Do not use "—" as a hyphen.
- **No exclamation marks in body copy** (the design does the shouting). One
  exclamation is acceptable only inside a quote from the venue.
- **Brand stays Latin.** `Mell` / `MELL` / `PS5` / `PlayStation 5` / game titles
  are never transliterated.

## 3. Glossary (RU → BE → EN)

| Russian                                    | Belarusian                         | English                      | Notes                                                                                             |
| ------------------------------------------ | ---------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------- |
| бильярд                                    | більярд                            | billiards                    | The room/sport; "бильярдный стол" → "більярдны стол" → "billiards table"                          |
| русский бильярд                            | рускі більярд                      | Russian billiards            | Russian pyramid; confirmed by the venue's 2024 tournament post                                    |
| американский пул                           | амерыканскі пул                    | American pool                | Not "американский бильярд"; keep "pool" in English                                                |
| сукно                                      | сукно                              | cloth                        | Both "cloth" and "felt" are acceptable in English; site copy uses "cloth"                         |
| кий                                        | кій                                | cue                          |                                                                                                   |
| шар                                        | шар                                | ball                         | Plural "шары" → "шары" → "balls"                                                                  |
| луза                                       | луза                               | pocket                       | Used only in the 404 joke ("страница ушла в лузу")                                                |
| партия / игра                              | партыя / гульня                    | game / frame                 |                                                                                                   |
| настольный футбол                          | настольны футбол                   | table football               |                                                                                                   |
| кикер                                      | кікер                              | kicker table                 | The venue itself says "наш кикер" (RU). In EN "kicker table" after first mention; in BE "кікер"   |
| кальян                                     | кальян                             | hookah                       | Same word in BE; EN "hookah" (not "shisha")                                                       |
| джойстик / геймпад                         | джойсцік / геймпад                 | controller                   | "DualSense" only in photo alt text                                                                |
| PlayStation 5 / PS5                        | PlayStation 5 / PS5                | PlayStation 5 / PS5          | Never translated                                                                                  |
| GTA VI · EA Sports FC 27 · EA Sports UFC 6 | same                               | same                         | Game titles never translated                                                                      |
| лаунж-бар                                  | лаўнж-бар                          | lounge bar                   | The descriptor may stay Latin on decorative labels                                                |
| кухня                                      | кухня                              | kitchen                      | Menu section, not the room                                                                        |
| бар                                        | бар                                | bar                          |                                                                                                   |
| драники                                    | дранікі                            | draniki                      | EN keeps the transliteration because it is a Belarusian dish; add a gloss only in prose if needed |
| бургер                                     | бургер                             | burger                       |                                                                                                   |
| пицца                                      | піца                               | pizza                        |                                                                                                   |
| паста                                      | паста                              | pasta                        |                                                                                                   |
| колбаски                                   | каўбаскі                           | sausages                     |                                                                                                   |
| грибы (закуска)                            | грыбы                              | mushrooms                    | As a bar snack                                                                                    |
| десерт                                     | дэсерт                             | dessert                      |                                                                                                   |
| молочный коктейль                          | малочны кактэйль                   | milkshake                    |                                                                                                   |
| коктейль                                   | кактэйль                           | cocktail                     | BE spelling: кактэйль, кактэйлі                                                                   |
| лимонад                                    | ліманад                            | lemonade                     | Soft drink; EN "soft drinks" where plural generic                                                 |
| пиво                                       | піва                               | beer                         | "Разливное и бутылочное" → "разліўное і бутэлечнае" → "draught and bottled"                       |
| кофе                                       | кава                               | coffee                       | BE never "кофе"                                                                                   |
| чай                                        | чай                                | tea                          | Same word                                                                                         |
| бронь стола / забронировать                | браніраванне стала / забраніраваць | table booking / book a table | BE: браніраванне, браніруйце (not "бронь")                                                        |
| позвонить                                  | пазваніць                          | call                         |                                                                                                   |
| написать в Instagram                       | напісаць у Instagram               | message us on Instagram      |                                                                                                   |
| часы работы                                | гадзіны працы                      | opening hours                |                                                                                                   |
| выходной                                   | выходны                            | closed                       | `common.closed`; BE plural "выхадныя" for several days                                            |
| адрес                                      | адрас                              | address                      |                                                                                                   |
| улица Зенитчиков                           | вуліца Зенітчыкаў                  | Zenitchikov Street           | City: Волковыск → Ваўкавыск → Volkovysk                                                           |
| Волковыск                                  | Ваўкавыск                          | Volkovysk                    | Do not use the Russian spelling in BE/EN                                                          |
| турнир                                     | турнір                             | tournament                   |                                                                                                   |
| корпоратив                                 | карпаратыў                         | corporate party              |                                                                                                   |
| день рождения                              | дзень нараджэння                   | birthday                     |                                                                                                   |
| игровой вечер                              | гульнявы вечар                     | game night                   |                                                                                                   |
| компания (гостей)                          | кампанія                           | group                        | BE: кампанія (not "кампанія" as company/organisation)                                             |
| вечер                                      | вечар                              | evening                      |                                                                                                   |
| атмосфера                                  | атмасфера                          | atmosphere                   |                                                                                                   |
| до поздней ночи                            | да позняй ночы                     | open late                    |                                                                                                   |
| лимонад и закуски                          | ліманад і закускі                  | lemonade and snacks          |                                                                                                   |
| совок для кия                              | —                                  | cue rack                     | Not used in copy                                                                                  |
| кий, мел и правила                         | кій, крэйда і правілы              | cue, chalk and the rules     | BE "крэйда" (chalk), not "мел"                                                                    |
| стол на час                                | стол на гадзіну                    | an hour at the table         |                                                                                                   |
| шахматы в движении                         | шахматы ў руху                     | chess in motion              | Verbatim venue quote; keep the metaphor                                                           |

## 4. Name and brand handling

- The site/wordmark is **MELL** (uppercase, Unbounded, decorative). In prose the
  venue is **Mell** (RU/BE prose may also say "Мелл"/"Мелл" only if quoting the
  venue; the site copy uses "Mell" consistently).
- `@cafe_mell_loungebar` is always Latin, never translated or shortened in links.
- The descriptor **lounge bar** may stay Latin in decorative labels
  (`лаунж-бар` / `лаўнж-бар` in running copy; `lounge bar` on stickers).
- Do not translate legal/place names: Volkovysk/Ваўкавыск, Zenitchikov Street,
  Belarus/Беларусь.
- Attribution lines ("Фото — @cafe_mell_loungebar", "Design and development —
  Digital Belarus") keep names in Latin except the connective words.

## 5. Numbers, dates and formats

- Phone format everywhere: `+375 33 992 44 44` (link `tel:+375339924444`).
- Coordinates: `53.153548, 24.458292` (same in all locales).
- Opening hours: 24-hour clock `14:00–02:00`; after-midnight closing times are
  printed as `00:00`/`02:00`, never "midnight".
- Weekday labels (index 0 = Monday): RU `Пн Вт Ср Чт Пт Сб Вс`;
  BE `Пн Аў Ср Чц Пт Сб Нд`; EN `Mon Tue Wed Thu Fri Sat Sun`.
- "Closed" is rendered from `common.closed`, not typed into the table component.
- Compact hours label (`common.openFrom`): RU "Пн, Чт–Вс с 14:00";
  BE "Пн, Чц–Нд з 14:00"; EN "Mon, Thu–Sun from 14:00".
- The copyright year is 2026 in all locales (matches the project year).
- No dates of events are ever published (see content policy).

## 6. Gallery captions and alt text

`galleryPage.items` is ordered exactly like `GALLERY` in
`src/content/media.ts` (12 items). Captions are short handwritten annotations
(fits Caveat, ≤ 6–8 words), alt text is a factual description of the photograph
in that locale. When a photo changes, its `alt`/`caption` must be rewritten in
all three catalogues — the frontend reuses `items[0]`, `[2]`, `[8]`, `[10]`,
`[11]` for the hero and experience cards, so those five indices are especially
sensitive. Full mapping: [image credits](../design/image-credits.md).

## 7. Belarusian orthography checklist

- Use `ў` after vowels ("у нас" → "у нас", but "на ўсе" → depends on position;
  "будзе ў" etc.), `і` never `и`, `ё` where etymologically present
  ("зялёны", "параўнаць"), and the apostrophe `’`/`'` inside words
  ("з'яўляецца", "аб'ява").
- Watch Russianisms: RU `только` → BE `толькі`; RU `что` → BE `што`;
  RU `это` → BE `гэта`; RU `очень` → BE `вельмі`; RU `можно` → BE `можна`;
  RU `нужно` → BE `трэба`; RU `сейчас` → BE `зараз`; RU `кафе` → BE `кафэ`;
  RU `десерт` → BE `дэсерт`; RU `коктейль` → BE `кактэйль`;
  RU `мороженое` → BE `марожанае`; RU `часы` → BE `гадзіны`;
  RU `среда` → BE `серада`; RU `вторник` → BE `аўторак`.
- Weekday abbreviation `Аў` (аўторак) and `Чц` (чацвер) are correct; do not use
  Russian `Вт`/`Чт` in BE.

## 8. English checklist

- No calques from Russian: "billiard club" → "billiards club" only if needed;
  "lounge bar" is fine; "hookah" not "hookah bar"; "table booking" not "reservation
  of table".
- Natural contractions are welcome in body copy ("don't", "it's"), but headings
  stay clean.
- Use sentence case for headings in copy; the CSS applies uppercase display
  styling.
- "Kicker table" is the readable English term for "кикер"; after the first
  mention on a page, "the table" is enough.

If a phrase cannot be made to sound native, rewrite the idea — do not import the
Russian sentence structure.
