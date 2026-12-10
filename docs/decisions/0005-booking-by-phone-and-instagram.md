# 0005 — Booking by phone and Instagram, no backend or forms

Status: accepted
Date: 2026-12-10

## Context

Guests book tables by phoning Mell or messaging its Instagram. The venue has no booking software, no website administrator and no process for handling an inbox or a database of personal data. The site must not create obligations the venue cannot meet: a form that silently collects names and phone numbers would be worse than no form at all, and a third-party booking widget would add cookies, scripts and fees.

## Decision

Booking happens through two native channels only: the phone `+375 33 992 44 44` via `tel:` links (primary action on every page) and Instagram direct messages to `@cafe_mell_loungebar` (secondary action). The site has no forms, no server actions, no API routes, no cookies, no analytics and no data storage. Opening hours, address, phone, coordinates and map links are static constants in `src/lib/site.ts` and `src/content/venue.ts`. The booking _process_ is explained as steps on `/play` and `/events`, but the actual reservation is completed by the guest on the phone or in the DM.

## Consequences

- Zero privacy surface: the site cannot leak or lose guest data because it never receives any.
- Zero operational surface: no server, no database, no email integration, no spam handling.
- Static hosting on Vercel stays cheap and simple; the whole site is cacheable HTML.
- The booking experience is a phone call — which is what the venue already does well — but it is not measurable or instant. The page copy manages expectations with a clear "call us" framing rather than promising online availability.
- Instagram is the only asynchronous channel; if DM volume grows, that is a business decision, not a code change.

## Alternatives considered

- A contact/booking form — would need a backend or a third-party form service, plus data-protection handling and anti-spam. Rejected.
- A third-party booking widget — adds cookies, third-party scripts, accounts and sometimes fees; conflicts with the no-analytics, no-cookies rule. Rejected.
- Telegram or WhatsApp booking — not the venue's established channels; would add expectations the staff do not monitor.
- An email link — slower than a call for an evening decision and opens a mail client few guests use.
