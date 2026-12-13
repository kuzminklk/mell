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
   drift, empty strings and leftover placeholder copy. The v2 `poster` namespace
   is additive: it carries the short printed-caps poster material and never
   replaces the long-form copy (see §3).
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

## 3. Poster copy (poster-sheet art direction)

The v2 site is a dense printed poster sheet: copy is **typographic material**, not
paragraphs. The `poster` namespace mirrors the poster devices (annotations,
stickers, tickers, table labels, small print). It is **additive** — it never
replaces the long-form keys in `home`, `play`, `menuPage`, `eventsPage`,
`galleryPage`, `visitPage`, `footer`.

**v3 "Paper & Ink" usage (current).** v3 keeps the same catalogues but uses far
fewer poster devices: the layouts are calmer and more monochrome, with at most one
thin ticker strip (no ticker spam), no numbered booking-steps chain on the home
page, fewer stickers/annotations and fewer bands. Treat `poster.*` as a menu, not a
checklist: use the subset the component actually renders and do not invent new
decorative copy to fill space — empty paper is part of the composition. Keys that
v3 stops using stay in all three catalogues on purpose (cheap to keep, ready if a
device returns); do not delete or trim them without asking content. The v3 hero
budget maps onto existing keys — `shared.eyebrow` (3 words),
`shared.kickerLine1/2` (2-line descriptor), `shared.captions` (first four = the four
small labels), `shared.giantLabels` (four labels), `shared.ctaBar` (one black CTA
bar) and optionally `shared.smallPrintHead` (0–1 small-print line); inner-page
heroes can use their `poster.<page>.eyebrow`. No new copy variants were needed for
v3, and no catalogue keys were added in the v3 content pass.

Rules for `poster.*` strings:

- **Caps-first, short, no full stop.** Write RU/BE in uppercase and EN in printed
  uppercase/title form; the string must work set in condensed caps. Keep to about
  8 words (the small-print lines are the only longer ones). No terminal periods,
  no exclamation marks.
- **Poster grammar.** Noun phrases, infinitive/imperative fragments and colon
  annotations — not sentences with subordinate clauses. Printed annotations start
  with `": "` and read as marginalia, e.g. RU `": КРАСНОЕ И ЗЕЛЁНОЕ СУКНО"`,
  EN `": RED AND GREEN CLOTH"`.
- **Facts never live in poster strings.** Phone, address, coordinates, hours
  numbers and the copyright line come from `site.ts` / `venue.ts`; only their
  labels are translated (`poster.shared.giantLabels`, `poster.hours.*`,
  `poster.visit.columns`). No prices, no event dates, no reviews.
- **CTA bar and ticker are chrome.** `poster.shared.ctaBar` is the word only — the
  `→ … ←` arrows are drawn by CSS. `poster.shared.ticker[i]` are plain words; the
  component inserts `★`. Never put arrows, stars or slashes inside these strings.
- **Sticker labels are single nouns.** `poster.shared.experienceStickers`,
  `poster.events.stickers` and `poster.footer.columns` are chips, not sentences;
  `poster.booking.sticker` is the short word on the starburst stamp.
- **Numbered chips add their own numbers.** `poster.booking.steps`,
  `poster.play.rules` and the `rules` lines are text without "1./2./3." — the
  component draws the numbered circles.
- **Handwritten notes are lowercase.** `poster.shared.notes` are Caveat lines
  (~4–7 words), human and fact-free, e.g. RU "бильярд — это шахматы в движении",
  EN "billiards is chess in motion".
- **The giant footer line** is one venue-true, playful sentence (≤ 12 words), no
  superlatives or unverified claims: RU "ИНОГДА ЛУЧШИЙ ВЕЧЕР НАЧИНАЕТСЯ С ОДНОГО
  УДАРА", BE "ІНОДЫ ЛЕПШЫ ВЕЧАР ПАЧЫНАЕЦЦА З АДНАГО ЎДАРУ", EN "SOMETIMES THE
  BEST EVENING STARTS WITH ONE SHOT".
- **Locale caps for closed days:** RU `ВТ И СР — ВЫХОДНЫЕ`, BE `АЎ І СР —
ВЫХАДНЫЯ`, EN `CLOSED TUE–WED`; the table cell word is
  `poster.hours.closedLabel` (caps), while the sentence-case UI label remains
  `common.closed`.
- **No Cyrillic in EN**; brand/product names stay Latin (`PS5`, `Instagram`,
  `GTA VI`, `EA Sports FC 27`, `EA Sports UFC 6`). BE keeps the orthography rules
  in §8 — printing in caps does not change spelling (still `БІЛЬЯРД`, not `БИЛЬЯРД`).

Poster key map (identical shape in all three catalogues, arrays consumed by index
— reordering or resizing an array requires a matching component change):

| Group            | Keys                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `poster.shared`  | `eyebrow[3]`, `kickerLine1`, `kickerLine2`, `captions[5]`, `giantLabels[4]`, `smallPrintHead`, `ctaBar`, `ctaBarNote`, `ticker[8]`, `annotations[6]`, `experienceStickers[4]`, `notes[2]` |
| `poster.home`    | `eyebrow`, `sectionLabels[6]`, `visitNote`                                                                                                                                                |
| `poster.play`    | `eyebrow`, `sectionLabels[4]`, `annotations[3]`, `rulesTitle`, `rules[3]`                                                                                                                 |
| `poster.menu`    | `eyebrow`, `sectionLabels[3]`, `lines[2]`, `note`                                                                                                                                         |
| `poster.events`  | `eyebrow`, `stickers[4]`, `note`, `sectionLabels[2]`                                                                                                                                      |
| `poster.gallery` | `eyebrow`, `note`, `counter`                                                                                                                                                              |
| `poster.visit`   | `eyebrow`, `columns[4]`, `note`                                                                                                                                                           |
| `poster.footer`  | `columns[7]`, `giantLine`, `closingKicker`                                                                                                                                                |
| `poster.booking` | `title`, `steps[3]`, `footerNote`, `sticker`                                                                                                                                              |
| `poster.hours`   | `dayLabel`, `hoursLabel`, `closedLabel`, `note`, `lateNote`                                                                                                                               |

The poster booking block is shared between home and `/play`; `/visit` reuses the
poster labels while its values stay in `site.ts` / `venue.ts`.

## 4. Glossary (RU → BE → EN)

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

## 5. Name and brand handling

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

## 6. Numbers, dates and formats

- Phone format everywhere: `+375 33 992 44 44` (link `tel:+375339924444`).
- Coordinates: `53.153548, 24.458292` (same in all locales).
- Opening hours: 24-hour clock `14:00–02:00`; after-midnight closing times are
  printed as `00:00`/`02:00`, never "midnight".
- Weekday labels (index 0 = Monday): RU `Пн Вт Ср Чт Пт Сб Вс`;
  BE `Пн Аў Ср Чц Пт Сб Нд`; EN `Mon Tue Wed Thu Fri Sat Sun`.
- "Closed" is rendered from `common.closed` (sentence case) or
  `poster.hours.closedLabel` (printed-caps tables), never typed into a component.
- Compact hours label (`common.openFrom`): RU "Пн, Чт–Вс с 14:00";
  BE "Пн, Чц–Нд з 14:00"; EN "Mon, Thu–Sun from 14:00".
- The copyright year is 2026 in all locales (matches the project year).
- No dates of events are ever published (see content policy).

## 7. Gallery captions and alt text

`galleryPage.items` is ordered exactly like `GALLERY` in
`src/content/media.ts` (12 items). Captions are short handwritten annotations
(fits Caveat, ≤ 6–8 words), alt text is a factual description of the photograph
in that locale. When a photo changes, its `alt`/`caption` must be rewritten in
all three catalogues — the frontend reuses `items[0]`, `[2]`, `[8]`, `[10]`,
`[11]` for the hero and experience cards, so those five indices are especially
sensitive. The poster band adds `poster.gallery.note` (where to see more) and
`poster.gallery.counter` (the printed "12 frames" note). Full mapping:
[image credits](../design/image-credits.md).

## 8. Belarusian orthography checklist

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

## 9. English checklist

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
