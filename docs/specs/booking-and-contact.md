# Booking and contact

Status: implemented (v3 "Paper & Ink" build, 2026-12-14; v2 remains the live release until v3 is verified)
Owner: frontend
Related: [ADR 0005](../decisions/0005-booking-by-phone-and-instagram.md) | [site constants](../../src/lib/site.ts) | [venue data](../../src/content/venue.ts)

## Problem

Guests decide to come in the evening and need one obvious way to reserve a table, ask a question or find the door — from a phone, in their language, without creating an account. Mell has no booking system, no administrators for a website inbox and no desire to store personal data.

## Behaviour

1. **Booking happens through the phone.** Every primary call to action — the compact masthead `CtaBar`, the hero CTA bar, the closing CTA band of every inner page and the home visit block — is a real link to `tel:+375339924444`, displaying `+375 33 992 44 44` from `site.phone` / `site.phoneHref`. Hero CTAs stay ink; each page's **single oxblood accent** is its primary closing CTA bar (or the closing stamp on `/visit` and home). The bars are real links with visible focus, never decoration.
2. **Instagram is the secondary channel.** Links to `https://www.instagram.com/cafe_mell_loungebar` (`site.instagram`) open in a new tab with `rel="noreferrer"`; the handle `@cafe_mell_loungebar` is displayed.
3. **There are no forms and no backend.** No input fields, no POST requests, no server actions, no database, no cookies, no analytics. The site is statically rendered; booking choices are made by the guest on the phone or in the DM.
4. **Hours are shown honestly.** `src/content/venue.ts` holds the schedule published by the venue: Monday 14:00–23:00, **Tuesday and Wednesday closed**, Thursday/Sunday until 00:00, Friday/Saturday until 02:00. v3 prints them as a calm `.poster-table` in the `/visit` practical band with `poster.hours.*` labels: closed days are marked by text (`poster.hours.closedLabel`, not colour-only), the compact label `common.openFrom` reads "Mon, Thu–Sun from 14:00", and the late-night note is `poster.hours.lateNote`. A written confirmation from the owner is a documented follow-up, not an invented fact; sources are in [docs/content/source-data.md](../content/source-data.md).
5. **The visit page gathers every channel** in one practical band: address/phone facts, the printed hours table, a small map print and links to Google Maps, Yandex Maps and OpenStreetMap (`site.maps`), plus the closing booking invitation. No third-party map iframe is embedded (privacy and performance).
6. **The booking flow is explained, not executed.** v3 removed the home booking-steps band; the flow is explained in the `/play` closing CTA band (three plain steps, `play.booking.steps`) and the `/events` closing contact band (three steps, `eventsPage.how.steps`), ending with the phone CTA. The shared `poster.booking.*` words remain in the catalogues for those bands.
7. **External links are typed correctly**: `tel:` for the phone, `https:` for Instagram and maps, with `target="_blank"` and `rel="noreferrer"` on external targets. Decorative arrow icons are `aria-hidden`.
8. **Address, coordinates and hours are language-independent constants**, repeated only from `src/lib/site.ts` and `src/content/venue.ts`; the address is displayed as published by the venue (`ул. Зенитчиков, 19Б, Волковыск`) and the postal code is omitted because public sources disagree.
9. **Structured data repeats the same venue facts.** The locale layout emits schema.org `BarOrPub` JSON-LD (name, address, geo, phone, Instagram, opening hours) so search engines can read the booking facts without scraping; it contains no customer data and is generated from the same constants, never hand-maintained.

## Content

- Booking labels: `nav.book`, `common.book`, `common.call`, `common.callToBook`, `common.bookHint`, `poster.shared.ctaBar`, `poster.booking.*`, `play.booking.*`, `eventsPage.how.*`, `visitPage.cta`.
- Contact labels: `common.phoneLabel`, `common.instagramLabel`, `common.instagramCta`, `visitPage.contacts.*`, `visitPage.map.*`.
- Hours: `weekdays` (array of seven), `common.openFrom`, `common.closed`, `common.hoursNote`, `visitPage.hours.*`, `poster.hours.*`.
- Footer contact column: `footer.contactTitle`, `footer.hoursTitle`.

## Acceptance criteria

- [x] Every booking CTA uses the venue `tel:` link; clicking it starts a call on mobile.
- [x] Instagram links point at `@cafe_mell_loungebar` and open safely in a new tab.
- [x] The visit page lists address, hours, phone, Instagram and three map links.
- [x] No form, input, cookie, analytics script or backend endpoint exists on any route.
- [x] Hours data is a single source of truth in `src/content/venue.ts`; the Tuesday–Wednesday closure is rendered as `common.closed` and repeated in the JSON-LD.
- [x] Local business JSON-LD (`BarOrPub`) exposes phone, address, geo coordinates, opening hours and Instagram.
- [x] Primary CTAs are real links to `tel:+375339924444` with visible focus on the paper and ink surfaces; each page has at most one oxblood accent (the closing CTA or a stamp).
- [x] v3 removed the home booking-steps band; `/play` and `/events` still explain the three-step booking flow before the phone CTA.
- [ ] Live call/Instagram/map links verified on production (see [launch QA report](../qa/2026-12-10-launch.md)).

## Out of scope

- Online reservation, table availability, prepayment.
- Contact forms, email, WhatsApp or Telegram booking.
- Embedded Google Maps iframes or third-party map SDKs.
- User data collection of any kind.

## Verification

Code inspection of `src/lib/site.ts`, `src/content/venue.ts`, `src/components/ui/CtaBar.tsx` and the poster bands; `grep -r "tel:" src/` in the browser QA; live channel spot-check in [docs/qa/2026-12-10-launch.md](../qa/2026-12-10-launch.md).
