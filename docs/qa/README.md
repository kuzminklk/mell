# QA reports

Visual, functional, accessibility and SEO verification of the Mell lounge-bar site.

| Report                                       | Scope                                                                                                                                                            |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [2026-12-10-launch.md](2026-12-10-launch.md) | v3 "Paper & Ink" verification (current) plus the v2 and v1 reports as appendices: all locales/routes, reduction metrics, contrast/accessibility, SEO, production |

v3 was released from commit `f9db35b` and verified on production deployment
`dpl_DKcsV1Cbut7BryaFWp69K4cXtqZX` (READY); its report is the main section of
[2026-12-10-launch.md](2026-12-10-launch.md), with the v2 and v1 reports as appendices.

Release screenshots live in [`docs/qa/screenshots/`](screenshots) and are captured from the verified v3
production build (same application code as the live deployment at `https://mell-lounge.vercel.app`); the
desktop landing-page hero at [`desktop-hero.png`](screenshots/desktop-hero.png) is referenced from the
project README, and `mobile-home.png`, `desktop-gallery.png`, `desktop-visit.png`, `desktop-play.png`
document the other key views at 390×844 / 1440×900. Production verification captures its own matrix under
`.cache/qa/production-v3/` (git-ignored).

## Automated evidence

The reports are backed by the repository's own checks and by browser verification against a production
build:

```bash
pnpm check                                  # typecheck + lint + i18n parity + unit tests (v3 design suite)
node scripts/check-i18n.mjs                 # catalogue integrity (ru/be/en parity, 430 strings)
python3 scripts/generate-print.py --check   # monochrome reprint manifest/aspect/size budget (48 files)
node scripts/qa/browser-audit.mjs --base http://127.0.0.1:3456 \
  --site https://mell-lounge.vercel.app --out .cache/qa/v3-final [--fullpage]
```

The browser audit drives headless Chrome over the DevTools protocol with **no extra npm dependencies**:
18 locale × route pages, DOM/metadata/JSON-LD assertions, the Chrome accessibility tree, network-request
and console-error capture (including failed responses), a broad computed-contrast scan over every visible
text element, webfont availability, tap-target sizes, a real Tab/focus sequence, keyboard checks for the
mobile menu, gallery lightbox (incl. caption contrast), language switcher and reduced motion, plus the v3
measurements: page heights and v2-baseline reduction, band/ticker/sticker/stamp/tape/crop-mark/star/CTA/
print counts, per-band ornament budgets, monochrome checks (no large gold or red fills, at most one
oxblood element), cut-out/torn presence, clipped-at-sheet-top and occluded-headline scans, duplicate-copy
scan, overflow at 390/768/1024/1440 px, 200 % text reflow and screenshots at 1440×900 and 390×844 (and
scrolled/full-page captures). Raw results are written to `.cache/qa/` (git-ignored); measured results and
exact command output are recorded in the report itself, never in advance.
