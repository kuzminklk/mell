# QA reports

Visual, functional, accessibility and SEO verification of the Mell lounge-bar site.

| Report                                       | Scope                                                                                                                                                          |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [2026-12-10-launch.md](2026-12-10-launch.md) | v2 poster-sheet re-release (current) plus the v1 launch appendix: all locales/routes, responsive layouts, contrast/accessibility, SEO, production verification |

Release screenshots live in [`docs/qa/screenshots/`](screenshots) and are captured from the verified v2
production build (same application code as the live deployment at `https://mell-lounge.vercel.app`); the
desktop landing-page hero at [`desktop-hero.png`](screenshots/desktop-hero.png) is referenced from the
project README, and `mobile-home.png`, `desktop-gallery.png`, `desktop-visit.png`, `desktop-play.png`
document the other key views at 390×844 / 1440×900. The production verification pass captured its own
50-image set under `.cache/qa/production-v2/` (git-ignored).

## Automated evidence

The reports are backed by the repository's own checks and by browser verification against a production
build:

```bash
pnpm check                        # typecheck + lint + i18n parity + unit tests (105 tests incl. v2 design suite)
node scripts/check-i18n.mjs      # catalogue integrity (ru/be/en parity, 430 strings)
python3 scripts/generate-duotone.py --check   # duotone reprint manifest/aspect/size budget
node scripts/qa/browser-audit.mjs --base http://127.0.0.1:3456 \
  --site https://mell-lounge.vercel.app --out .cache/qa/final [--fullpage]
```

The browser audit drives headless Chrome over the DevTools protocol with **no extra npm dependencies**:
18 locale × route pages, DOM/metadata/JSON-LD assertions, the Chrome accessibility tree, network-request
and console-error capture (including failed responses), a broad computed-contrast scan over every visible
text element, webfont availability, the v2 poster inventory (sheet/stage/bands/wordmark/tickers/stickers/
duotone prints), overflow at 390/768/1024/1440 px, 200% text reflow, tap-target sizes, a real Tab/focus
sequence, keyboard checks for the mobile menu, gallery lightbox (incl. caption contrast), language switcher
and reduced motion, plus screenshots at 1440×900 and 390×844 (and scrolled/full-page captures). Raw results
are written to `.cache/qa/` (git-ignored); measured results and exact command output are recorded in the
report itself, never in advance.
