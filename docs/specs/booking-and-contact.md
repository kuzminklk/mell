# Booking and contact

Status: implemented (2026-12-10)
Owner: frontend
Related: [ADR 0005](../decisions/0005-booking-by-phone-and-instagram.md) | [site constants](../../src/lib/site.ts) | [venue data](../../src/content/venue.ts)

## Problem

Guests decide to come in the evening and need one obvious way to reserve a table, ask a question or find the door — from a phone, in their language, without creating an account. Mell has no booking system, no administrators for a website inbox and no desire to store personal data.

## Behaviour

1. **Booking happens through the phone.** Every primary call to action (`nav.book`, `home.hero.book`, `play.booking.cta`, `visitPage.cta`, `footer` contact column) links to `tel:+375339924444` and displays `+375 33 992 44 44` from `site.phone` / `site.phoneHref`.
2. **Instagram is the secondary channel.** Links to `https://www.instagram.com/cafe_mell_loungebar` (`site.instagram`) open in a new tab with `rel="noreferrer"`; the handle `@cafe_mell_loungebar` is displayed.
3. **There are no forms and no backend.** No input fields, no POST requests, no server actions, no database, no cookies, no analytics. The site is statically rendered; booking choices are made by the guest on the phone or in the DM.
4. **Hours are shown honestly.** `src/content/venue.ts` holds the schedule published by the venue: Monday 14:00–23:00, **Tuesday and Wednesday closed**, Thursday/Sunday until 00:00, Friday/Saturday until 02:00. Day labels come from `weekdays.*`, closed days render `common.closed`, and the compact label `common.openFrom` reads "Mon, Thu–Sun from 14:00". A written confirmation from the owner is a documented follow-up, not an invented fact; sources are in [docs/content/source-data.md](../content/source-data.md).
5. **The visit page gathers every channel**: address block, hours table, phone, Instagram, and map links for Google Maps, Yandex Maps and OpenStreetMap (`site.maps`), plus the booking CTA. No third-party map iframe is embedded (privacy and performance).
6. **The booking flow is explained, not executed.** `/play` lists three steps (`play.booking.steps`) and `/events` lists three steps (`eventsPage.how.steps`), ending with the phone CTA.
7. **External links are typed correctly**: `tel:` for the phone, `https:` for Instagram and maps, with `target="_blank"` and `rel="noreferrer"` on external targets. Decorative arrow icons are `aria-hidden`.
8. **Address, coordinates and hours are language-independent constants**, repeated only from `src/lib/site.ts` and `src/content/venue.ts`; the address is displayed as published by the venue (`ул. Зенитчиков, 19Б, Волковыск`) and the postal code is omitted because public sources disagree.
9. **Structured data repeats the same venue facts.** The locale layout emits schema.org `BarOrPub` JSON-LD (name, address, geo, phone, Instagram, opening hours) so search engines can read the booking facts without scraping; it contains no customer data and is generated from the same constants, never hand-maintained.

## Content

- Booking labels: `nav.book`, `home.hero.book`, `common.book`, `common.call`, `common.callToBook`, `common.bookHint`, `play.booking.*`, `eventsPage.how.*`, `visitPage.cta`.
- Contact labels: `common.phoneLabel`, `common.instagramLabel`, `common.instagramCta`, `visitPage.contacts.*`, `visitPage.map.*`.
- Hours: `weekdays` (array of seven), `common.openFrom`, `common.closed`, `common.hoursNote`, `visitPage.hours.*`.
- Footer contact column: `footer.contactTitle`, `footer.hoursTitle`.

## Acceptance criteria

- [x] Every booking CTA uses the venue `tel:` link; clicking it starts a call on mobile.
- [x] Instagram links point at `@cafe_mell_loungebar` and open safely in a new tab.
- [x] The visit page lists address, hours, phone, Instagram and three map links.
- [x] No form, input, cookie, analytics script or backend endpoint exists on any route.
- [x] Hours data is a single source of truth in `src/content/venue.ts`; the Tuesday–Wednesday closure is rendered as `common.closed` and repeated in the JSON-LD.
- [x] Local business JSON-LD (`BarOrPub`) exposes phone, address, geo coordinates, opening hours and Instagram.
- [ ] Live call/Instagram/map links verified on production (see [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- Online reservation, table availability, prepayment.
- Contact forms, email, WhatsApp or Telegram booking.
- Embedded Google Maps iframes or third-party map SDKs.
- User data collection of any kind.

## Verification

Code inspection of `src/lib/site.ts`, `src/content/venue.ts` and the CTA components; `grep -r "tel:" src/` in the browser QA; live channel spot-check in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
