# Architecture decision records

| #                                                  | Decision                                                           | Status                            |
| -------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| [0001](0001-nextjs-app-router.md)                  | Next.js 16 App Router with static rendering and next-intl          | accepted                          |
| [0002](0002-message-catalogues-as-content.md)      | Message catalogues as the content source                           | accepted                          |
| [0003](0003-late-night-collage-visual-language.md) | Late-night collage visual language (adapted, not cloned)           | superseded by 0007 (visual layer) |
| [0004](0004-local-instagram-photography.md)        | Locally committed Instagram photography, never hotlinked           | accepted                          |
| [0005](0005-booking-by-phone-and-instagram.md)     | Booking by phone and Instagram, no backend or forms                | accepted                          |
| [0006](0006-static-multi-page-routes-and-seo.md)   | Static multi-page routes with per-locale SEO                       | accepted                          |
| [0007](0007-poster-sheet-redesign-v2.md)           | Poster-sheet redesign (v2) — printed poster surface, duotone print | superseded by 0008 (visual layer) |
| [0008](0008-monochrome-paper-ink-v3.md)            | Monochrome "Paper & Ink" reduction (v3) — two-tone print, budgets  | accepted (current visual system)  |

Format: context, decision, consequences, alternatives considered. Superseding an ADR means adding a new record and marking the old one superseded. New records start from [_template.md](_template.md).

The current visual system is v3 "Paper & Ink" (0008). It supersedes the v2 poster-sheet visual layer (0007), which remains the historical v2 record and superseded the v1 late-night-collage visual layer (0003). The "adapted, not cloned" principle and the photography/content/infrastructure decisions (0004–0006) remain in force.
