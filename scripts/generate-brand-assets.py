#!/usr/bin/env python3
"""Generate Mell's v2 brand assets from the real site fonts and photography.

Outputs (committed, regenerated on demand, no network at runtime):

  public/favicon.svg            paper tile with the blobby ink M + red loop
  public/icon.png               512x512 app icon (same blob-M artwork)
  public/apple-icon.png         180x180 apple touch icon (opaque)
  public/brand/blob-mark.svg    transparent blobby M mark (new v2 mark)
  public/brand/mell-mark.svg    the ball + M lockup mark (header wordmark)
  public/og/ru.png              1200x630 v2 poster-sheet Open Graph cards
  public/og/be.png
  public/og/en.png

The cards are the v2 "poster sheet" language: a warm paper sheet pinned on the
dark venue backdrop, the blobby MELL wordmark cropped along the bottom, a black
star-separated ticker, duotone photo prints in taped paper frames, a red CTA
sticker and Oswald condensed display type. Copy is read from
messages/{locale}.json (`poster.shared.*`, `meta.ogAlt`, `common.openFrom`,
`common.city`) with per-locale fallbacks and guards so no card ships stale
"daily/ежедневно" hours or untranslated Cyrillic on /en.

Method: compose local HTML in .cache/brand-render/, load the site's own WOFF2
subsets and duotone WebP reprints over file://, rasterise with headless Chrome,
then normalise/optimise the PNGs with Pillow. The shipped site never fetches
anything externally.

Requires Pillow and Google Chrome (`CHROME_BIN` overrides /usr/bin/google-chrome).
Run: python3 scripts/generate-brand-assets.py  (or scripts/generate-og.py for OG only)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from string import Template

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FONTS = PUBLIC / "fonts"
IMAGES = PUBLIC / "images"
DUOTONE = IMAGES / "duotone"  # deprecated v2 reprints (kept for compatibility)
PRINT = IMAGES / "print"  # v3 monochrome print reprints
MESSAGES = ROOT / "messages"
CACHE = ROOT / ".cache" / "brand-render"
CHROME = os.environ.get("CHROME_BIN", "/usr/bin/google-chrome")
CHROME_PROFILE = Path("/tmp/dsg-chrome")

# Brand palette — mirrors src/styles/tokens.css. Generated assets are the one
# place raw colour literals are allowed outside the token file.
# v3 "Paper & Ink" — aged paper + ink + ONE sparse oxblood accent.
INK = "#16130f"
INK_DEEP = "#0b0907"
INK_RAISED = "#1e1a14"
PAPER = "#e9e1cf"
PAPER_LIGHT = "#f2ebd9"
CREAM = "#e9e1cf"
CREAM_BRIGHT = "#f2ebd9"
CREAM_DIM = "#ded3bc"
RED = "#a3261b"
RED_BRIGHT = "#b93426"
GOLD = "#8b8172"

LOCALES = ("ru", "be", "en")

# Per-locale fallbacks, used only when messages/{locale}.json lacks a key.
FALLBACKS: dict[str, dict[str, object]] = {
    "ru": {
        "kicker1": "ЛАУНЖ-БАР",
        "kicker2": "НОВОГО ФОРМАТА",
        "eyebrow": ["ИГРАЙ", "ОТДЫХАЙ", "ВОЗВРАЩАЙСЯ"],
        "tagline": "Mell — лаунж-бар, бильярд и PlayStation 5 в Волковыске",
        "cta": "ЗАБРОНИРОВАТЬ",
        "city": "Волковыск",
        "hours": "Пн, Чт–Вс с 14:00",
        "ticker": ["БИЛЬЯРД", "PS5", "НАСТОЛЬНЫЙ ФУТБОЛ", "КАЛЬЯН", "КУХНЯ", "БАР"],
        "code": "RU / 01",
    },
    "be": {
        "kicker1": "ЛАЎНЖ-БАР",
        "kicker2": "НОВАГА ФАРМАТУ",
        "eyebrow": ["ГУЛЯЙ", "АДПАЧЫВАЙ", "ВЯРТАЙСЯ"],
        "tagline": "Mell — лаўнж-бар, більярд і PlayStation 5 у Ваўкавыску",
        "cta": "ЗАБРАНІРАВАЦЬ",
        "city": "Ваўкавыск",
        "hours": "Пн, Чц–Нд з 14:00",
        "ticker": ["БІЛЬЯРД", "PS5", "НАСТОЛЬНЫ ФУТБОЛ", "КАЛЬЯН", "КУХНЯ", "БАР"],
        "code": "BE / 01",
    },
    "en": {
        "kicker1": "LOUNGE BAR",
        "kicker2": "NEW FORMAT",
        "eyebrow": ["PLAY", "UNWIND", "COME BACK"],
        "tagline": "Mell — lounge bar, billiards and PlayStation 5 in Volkovysk",
        "cta": "BOOK A TABLE",
        "city": "Volkovysk",
        "hours": "Mon, Thu–Sun from 14:00",
        "ticker": ["BILLIARDS", "PS5", "TABLE FOOTBALL", "HOOKAH", "KITCHEN", "BAR"],
        "code": "EN / 01",
    },
}

# The venue is closed Tue-Wed; a "daily" claim must never reach a generated card.
STALE_DAILY_MARKERS = ("ежедневно", "штодзённа", "штодзенна", "daily")

# Venue photography for the collage. `<base>` resolves to the duotone reprint
# public/images/duotone/<base>-<variant>.webp, falling back to the original.
MAIN_PHOTOS = ("play-billiard", "hero-billiard", "gallery-01", "gallery-04")
SECOND_PHOTOS = ("hero-barista", "gallery-03", "menu-pasta", "gallery-05")
THIRD_PHOTOS = ("hero-controller", "gallery-09", "play-ps5", "hero-room")

GRAIN = (
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E"
    "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' "
    "stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' "
    "opacity='0.5'/%3E%3C/svg%3E\")"
)

# --------------------------------------------------------------------------- #
# Data helpers
# --------------------------------------------------------------------------- #


def read_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def pick(data: object, dotted: str, fallback: object) -> object:
    node: object = data
    for part in dotted.split("."):
        if isinstance(node, list) and part.isdigit() and int(part) < len(node):
            node = node[int(part)]
            continue
        if not isinstance(node, dict) or part not in node:
            return fallback
        node = node[part]
    if isinstance(node, str):
        return node.strip() or fallback
    return node


def site_constant(name: str, fallback: str) -> str:
    source = (ROOT / "src" / "lib" / "site.ts").read_text(encoding="utf-8")
    match = re.search(rf"{name}:\s*'([^']+)'", source)
    return match.group(1) if match else fallback


def relative_url(path: Path) -> str:
    """POSIX path of `path` relative to the render directory (for file:// use)."""
    return Path(os.path.relpath(path, CACHE)).as_posix()


def photo_url(base: str, variant: str) -> str:
    """v3 mono print if it exists, else the original photo (same aspect).

    `red`/`cream` map to the monochrome `ink` print so old call sites cannot
    reintroduce coloured reprints.
    """
    print_variant = "ink" if variant in ("red", "cream") else variant
    candidate = PRINT / f"{base}-{print_variant}.webp"
    path = candidate if candidate.exists() else IMAGES / f"{base}.webp"
    if not path.exists():
        raise SystemExit(f"missing photo or print reprint for {base}")
    return relative_url(path)


def first_existing(names: tuple[str, ...]) -> str:
    for name in names:
        if (IMAGES / f"{name}.webp").exists():
            return name
    raise SystemExit(f"none of the venue photos exist: {', '.join(names)}")


def locale_content(locale: str) -> dict[str, object]:
    """Merge localized poster copy over the fallbacks (with untranslated guards)."""
    fallback = FALLBACKS[locale]
    data: dict = read_json(MESSAGES / f"{locale}.json") if (MESSAGES / f"{locale}.json").exists() else {}
    ru_data: dict = read_json(MESSAGES / "ru.json") if (MESSAGES / "ru.json").exists() else {}

    def localized(dotted: str, default: object) -> object:
        value = pick(data, dotted, default)
        if locale == "ru":
            return value
        if ru_data and value == pick(ru_data, dotted, None):
            return default
        if locale == "en" and isinstance(value, str) and any(
            "\u0400" <= char <= "\u04ff" for char in value
        ):
            return default
        return value

    content: dict[str, object] = {
        "kicker1": localized("poster.shared.kickerLine1", fallback["kicker1"]),
        "kicker2": localized("poster.shared.kickerLine2", fallback["kicker2"]),
        "eyebrow": localized("poster.shared.eyebrow", fallback["eyebrow"]),
        "cta": localized("poster.shared.ctaBar", fallback["cta"]),
        "city": localized("common.city", fallback["city"]),
        "tagline": localized("meta.ogAlt", fallback["tagline"]),
        "ticker": localized("poster.shared.ticker", fallback["ticker"]),
        "hours": localized("common.openFrom", fallback["hours"]),
        "code": fallback["code"],
    }
    hours = str(content["hours"])
    if any(marker in hours.lower() for marker in STALE_DAILY_MARKERS):
        hours = str(fallback["hours"])
    content["hours"] = hours
    content["phone"] = site_constant("phone", "+375 33 992 44 44")
    content["instagram"] = site_constant("instagramHandle", "@cafe_mell_loungebar")
    return content


def split_headline(words: list[str]) -> list[str]:
    """Poster line breaks: one word per line for 2-3 words, tail grouped for 4+."""
    if len(words) <= 3:
        return list(words)
    return [words[0], words[1], " ".join(words[2:])]


# --------------------------------------------------------------------------- #
# Fonts
# --------------------------------------------------------------------------- #

FAMILIES = (
    ("Unbounded", "300 900", "unbounded"),
    ("Oswald", "300 700", "oswald"),
    ("Golos Text", "400 900", "golos-text"),
    ("Caveat", "400 700", "caveat"),
    ("JetBrains Mono", "400 700", "jetbrains-mono"),
)

UNICODE_CYRILLIC = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116"
UNICODE_LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2122"


def font_faces() -> str:
    rules: list[str] = []
    for family, weight, slug in FAMILIES:
        for subset, unicode_range in (
            ("cyrillic", UNICODE_CYRILLIC),
            ("latin", UNICODE_LATIN),
        ):
            filename = f"{slug}-normal-{subset}-{weight.replace(' ', '-')}.woff2"
            path = FONTS / filename
            if not path.exists():
                raise SystemExit(f"missing font subset: {path}")
            rules.append(
                "@font-face {"
                f"font-family: '{family}';"
                f"src: url('{relative_url(path)}') format('woff2');"
                f"font-weight: {weight};"
                "font-style: normal;"
                "font-display: block;"
                f"unicode-range: {unicode_range};"
                "}"
            )
    return "\n".join(rules)


# --------------------------------------------------------------------------- #
# Blobby MELL wordmark + blob M mark (kept in sync with BlobWordmark.tsx)
# --------------------------------------------------------------------------- #

BLOB_LETTERS = (
    {
        "rotate": -1.5,
        "cx": 230,
        "cy": 210,
        "dy": 0,
        "path": "M 110 300 L 110 120 L 230 268 L 350 120 L 350 300",
        "bulges": ((110, 120, 56), (350, 120, 56), (230, 268, 58)),
    },
    {
        "rotate": 1.0,
        "cx": 500,
        "cy": 210,
        "dy": -4,
        "path": "M 560 120 L 440 120 L 440 300 L 560 300 M 440 208 L 540 208",
        "bulges": ((560, 120, 54), (560, 300, 54)),
    },
    {
        "rotate": -1.0,
        "cx": 745,
        "cy": 210,
        "dy": 4,
        "path": "M 680 120 L 680 300 L 810 300",
        "bulges": ((680, 120, 54), (810, 300, 60)),
    },
    {
        "rotate": 1.5,
        "cx": 925,
        "cy": 210,
        "dy": -2,
        "path": "M 860 120 L 860 300 L 990 300",
        "bulges": ((860, 120, 54), (990, 300, 60)),
    },
)

BLOB_LOOPS = (
    "M 78 268 C 22 168, 150 78, 258 120 C 352 158, 336 292, 224 300 C 128 306, 92 216, 168 188",
    "M 402 306 C 366 196, 512 96, 624 152 C 712 198, 632 300, 526 292",
    "M 700 318 C 770 152, 980 108, 1046 202 C 1104 288, 906 368, 784 316",
)

BLOB_LETTER_MARKS = ((160, 180, "M"), (492, 150, "E"), (726, 180, "L"), (906, 180, "L"))


def blob_wordmark_svg(ink: str, loop: str, labels: bool = True) -> str:
    """Inline SVG of the blobby MELL wordmark (width 1100, height 380)."""
    parts = [
        '<svg class="blob" viewBox="0 0 1100 380" fill="none" '
        f'aria-hidden="true" style="display:block;width:100%;height:auto;overflow:visible">'
    ]
    for letter in BLOB_LETTERS:
        outer = f'rotate({letter["rotate"]} {letter["cx"]} {letter["cy"]}) translate(0 {letter["dy"]})'
        parts.append(f'<g transform="{outer}">')
        parts.append(
            f'<path d="{letter["path"]}" stroke="{ink}" stroke-width="108" '
            'stroke-linecap="round" stroke-linejoin="round"/>'
        )
        for cx, cy, r in letter["bulges"]:
            parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{ink}"/>')
        parts.append("</g>")
    parts.append(f'<g stroke="{loop}" stroke-width="4.5" stroke-linecap="round">')
    for path in BLOB_LOOPS:
        parts.append(f'<path d="{path}"/>')
    parts.append("</g>")
    if labels:
        parts.append(
            f'<g fill="{loop}" style="font-family:\'JetBrains Mono\',monospace;'
            'font-size:24px;letter-spacing:1px" text-anchor="middle">'
        )
        for x, y, letter in BLOB_LETTER_MARKS:
            parts.append(f'<text x="{x}" y="{y}">{letter}</text>')
        parts.append("</g>")
    parts.append("</svg>")
    return "".join(parts)


def blob_m_mark_svg(size: int) -> str:
    """Centred v3 blobby M mark (ink) for favicon/app icons."""
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 360 400" fill="none" aria-hidden="true">
<g transform="translate(-48 0)">
  <g transform="rotate(-1.5 230 210)">
    <path d="M 110 300 L 110 120 L 230 268 L 350 120 L 350 300" stroke="{INK}" stroke-width="108" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="110" cy="120" r="56" fill="{INK}"/>
    <circle cx="350" cy="120" r="56" fill="{INK}"/>
    <circle cx="230" cy="268" r="58" fill="{INK}"/>
  </g>
</g>
</svg>"""


def ball_mark_svg(size: int) -> str:
    """The ball + M lockup (kept for public/brand/mell-mark.svg)."""
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
<circle cx="24" cy="24" r="22" fill="{RED}"/>
<circle cx="24" cy="24" r="17.4" stroke="{CREAM_BRIGHT}" stroke-opacity="0.3" stroke-width="0.8"/>
<path d="M12.5 17.5a14.5 14.5 0 0 1 18-5.4" stroke="{CREAM_BRIGHT}" stroke-opacity="0.22" stroke-linecap="round" stroke-width="1.4"/>
<path d="M14 31V17.5l10 10 10-10V31" stroke="{CREAM_BRIGHT}" stroke-linejoin="miter" stroke-linecap="square" stroke-width="3.2"/>
</svg>"""


# --------------------------------------------------------------------------- #
# Chrome rendering
# --------------------------------------------------------------------------- #


def run_chrome(html_text: str, name: str, width: int, height: int, out_path: Path) -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    CHROME_PROFILE.mkdir(parents=True, exist_ok=True)
    html_path = CACHE / f"{name}.html"
    html_path.write_text(html_text, encoding="utf-8")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.exists():
        out_path.unlink()

    command = [
        CHROME,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--hide-scrollbars",
        "--allow-file-access-from-files",
        "--force-device-scale-factor=1",
        f"--user-data-dir={CHROME_PROFILE}",
        f"--window-size={width},{height}",
        "--virtual-time-budget=6000",
        f"--screenshot={out_path}",
        html_path.as_uri(),
    ]
    result = subprocess.run(command, capture_output=True, text=True, timeout=180)
    if not out_path.exists():
        raise SystemExit(
            f"headless Chrome failed to write {out_path}\n"
            f"stdout: {result.stdout[-2000:]}\nstderr: {result.stderr[-2000:]}"
        )
    with Image.open(out_path) as image:
        actual = image.size
    if actual != (width, height):
        raise SystemExit(f"{out_path} rendered {actual}, expected {(width, height)}")


def optimise_png(path: Path, budget_kib: int = 600) -> None:
    """Normalise to RGB and keep the file inside the OG size budget."""
    with Image.open(path) as image:
        image = image.convert("RGB")
        image.save(path, format="PNG", optimize=True)
    if path.stat().st_size <= budget_kib * 1024:
        return
    with Image.open(path) as image:
        image = image.convert("RGB")
        quantized = image.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        quantized.save(path, format="PNG", optimize=True)


# --------------------------------------------------------------------------- #
# Open Graph poster-sheet cards
# --------------------------------------------------------------------------- #

OG_TEMPLATE = Template(
    """<!doctype html>
<html lang="$locale">
<head>
<meta charset="utf-8">
<title>Mell · $locale</title>
<style>
$font_faces
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; background: $ink_deep; }
body { font-family: 'Golos Text', sans-serif; color: $ink; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
.stage { position: relative; width: 1200px; height: 630px; overflow: hidden; background: $ink_deep; }
.stage__photo { position: absolute; left: -40px; top: -40px; width: 1280px; height: 710px; object-fit: cover; filter: grayscale(1) contrast(1.1) brightness(0.44); opacity: 0.9; }
.stage__scrim { position: absolute; inset: 0; background: radial-gradient(ellipse 70% 90% at 72% 8%, rgba(216,35,47,0.2), transparent 60%), $ink_deep; opacity: 0.84; }
.stage__grain { position: absolute; inset: 0; background-image: $grain; opacity: 0.08; mix-blend-mode: overlay; }

.sheet { position: absolute; left: 34px; top: 28px; width: 1132px; height: 574px; background: $paper; overflow: hidden; box-shadow: 0 26px 70px -28px #000, 0 0 0 1px rgba(255,248,236,0.08); }
.sheet__grain { position: absolute; inset: 0; z-index: 9; pointer-events: none; background-image: $grain; opacity: 0.5; mix-blend-mode: multiply; }

/* black star ticker masthead across the top of the sheet */
.masthead { position: absolute; top: 0; left: 0; right: 0; height: 46px; z-index: 4; display: flex; align-items: center; background: $ink; color: $paper_light; overflow: hidden; }
.masthead__items { display: flex; align-items: center; flex: 1; overflow: hidden; padding-left: 22px; }
.masthead__item { display: inline-flex; align-items: center; gap: 10px; padding-right: 10px; font-family: 'Oswald', sans-serif; font-size: 13px; font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; white-space: nowrap; }
.masthead__item svg { width: 12px; height: 12px; flex: none; }
.masthead__phone { padding-right: 22px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; white-space: nowrap; }

.topbar { position: absolute; top: 62px; left: 26px; right: 26px; display: flex; align-items: flex-start; justify-content: space-between; z-index: 3; }
.topbar__brand { display: flex; align-items: baseline; gap: 10px; }
.topbar__name { font-family: 'Unbounded', sans-serif; font-weight: 900; font-size: 16px; letter-spacing: -0.03em; line-height: 1; }
.topbar__sub { font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 500; letter-spacing: 0.26em; text-transform: uppercase; color: rgba(10,9,11,0.62); }
.sticker-cta { display: inline-block; padding: 7px 12px; background: $red; color: $cream_bright; border: 1px solid $ink; font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; transform: rotate(-1.5deg); }
.topbar__code { margin-top: 6px; text-align: right; font-family: 'JetBrains Mono', monospace; font-size: 9px; letter-spacing: 0.18em; color: rgba(10,9,11,0.5); }
.hairline { position: absolute; top: 100px; left: 26px; right: 26px; height: 1px; background: rgba(10,9,11,0.28); z-index: 3; }

.copy { position: absolute; left: 26px; top: 116px; width: 610px; z-index: 3; }
.kicker { font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(10,9,11,0.72); line-height: 1.55; }
.kicker b { color: $ink; font-weight: 700; }
.headline { margin-top: 11px; font-family: 'Oswald', sans-serif; font-weight: 700; font-size: 58px; line-height: 0.9; letter-spacing: -0.01em; text-transform: uppercase; }
.headline span { display: block; }
.headline .outline { color: transparent; -webkit-text-stroke: 1.6px $ink; }
.tagline { margin-top: 11px; width: 400px; font-family: 'Golos Text', sans-serif; font-size: 12.5px; line-height: 1.42; color: rgba(10,9,11,0.78); }
.cta-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 286px; margin-top: 13px; padding: 7px 10px; background: $ink; color: $paper_light; font-family: 'Oswald', sans-serif; font-size: 15px; font-weight: 500; letter-spacing: 0.02em; text-transform: uppercase; }
.cta-line i { font-style: normal; font-family: 'Oswald', sans-serif; font-weight: 300; font-size: 18px; line-height: 0.7; }
.cta-line b { flex: 1; text-align: center; font-weight: 500; }
.note { position: absolute; left: 322px; top: 388px; transform: rotate(-2deg); font-family: 'Caveat', cursive; font-size: 23px; font-weight: 500; line-height: 1; color: $ink; z-index: 4; }
.note em { font-style: normal; color: $red; }

.collage { position: absolute; right: 20px; top: 112px; width: 490px; height: 340px; z-index: 4; }
.frame { position: absolute; padding: 7px 7px 0; background: $paper_light; border: 1px solid $ink; }
.frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
.frame--a { top: 0; right: 8px; width: 244px; height: 314px; transform: rotate(3.4deg); box-shadow: 8px 8px 0 -2px $ink; }
.frame--a img { height: 260px; }
.frame--b { left: 0; bottom: -4px; width: 190px; height: 240px; transform: rotate(-4.2deg); box-shadow: 8px 8px 0 -2px $ink; }
.frame--b img { height: 188px; }
.frame--c { right: 212px; bottom: 8px; width: 126px; height: 154px; transform: rotate(2.5deg); box-shadow: 6px 6px 0 -2px $ink; }
.frame--c img { height: 120px; }
.frame__tape { position: absolute; width: 64px; height: 16px; background: rgba(247,239,226,0.82); border: 1px solid rgba(10,9,11,0.18); }
.frame--a .frame__tape { top: -8px; left: -15px; transform: rotate(-7deg); }
.frame--b .frame__tape { top: -7px; right: -11px; transform: rotate(6deg); }
.collage .sticker-city { position: absolute; right: 2px; bottom: 20px; padding: 5px 9px; background: $paper_light; border: 1px solid $ink; color: $ink; font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; transform: rotate(3deg); z-index: 5; }
.star-gold { position: absolute; left: 160px; top: -14px; color: $gold; z-index: 5; }
.star-red { position: absolute; right: -4px; top: 224px; color: $red; z-index: 5; }

.blob-band { position: absolute; left: 12px; right: 12px; bottom: 0; height: 226px; overflow: hidden; z-index: 2; }
.blob-band svg { position: absolute; left: 0; top: -6px; width: 100%; }
.blob-sticker { position: absolute; left: 150px; bottom: 128px; z-index: 5; padding: 6px 10px; background: $paper_light; border: 1px solid $ink; font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; transform: rotate(-2deg); }
</style>
</head>
<body>
<div class="stage">
  <img class="stage__photo" src="$stage_photo" alt="">
  <div class="stage__scrim"></div>
  <div class="stage__grain"></div>

  <div class="sheet">
    <div class="masthead">
      <div class="masthead__items">$ticker</div>
      <div class="masthead__phone">$phone</div>
    </div>

    <div class="topbar">
      <div class="topbar__brand">
        <span class="topbar__name">MELL</span>
        <span class="topbar__sub">lounge bar</span>
      </div>
      <div>
        <span class="sticker-cta">$cta</span>
        <div class="topbar__code">$code</div>
      </div>
    </div>
    <div class="hairline"></div>

    <div class="copy">
      <p class="kicker">: <b>$kicker1</b> · $city<br>: $kicker2</p>
      <h2 class="headline">$headline</h2>
      <p class="tagline">$tagline</p>
      <div class="cta-line"><i>→</i><b>$cta</b><i>←</i></div>
    </div>
    <p class="note">$hours</p>

    <div class="collage">
      <span class="star-gold">$star_gold</span>
      <figure class="frame frame--a"><span class="frame__tape"></span><img src="$photo_a" alt=""></figure>
      <figure class="frame frame--b"><span class="frame__tape"></span><img src="$photo_b" alt=""></figure>
      <span class="sticker-city">$city</span>
    </div>

    <div class="blob-band">$blob</div>
    <span class="blob-sticker">$sticker_blob</span>

    <div class="sheet__grain"></div>
  </div>
</div>
</body>
</html>
"""
)


def ticker_html(items: list[str]) -> str:
    star = (
        '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.2 7.8 L20 10 '
        'L12.2 12.2 L10 20 L7.8 12.2 L0 10 L7.8 7.8 Z" fill="currentColor"/></svg>'
    )
    parts: list[str] = []
    for item in items[:6]:
        parts.append(f'<span class="masthead__item">{item}{star}</span>')
    return "".join(parts)


def star_svg(size: int, color: str) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 40 40" aria-hidden="true" '
        f'style="display:block"><polygon points="20,0 21.9,13.2 34.6,5.4 26.8,18.1 40,20 '
        f'26.8,21.9 34.6,34.6 21.9,26.8 20,40 18.1,26.8 5.4,34.6 13.2,21.9 0,20 13.2,18.1 '
        f'5.4,5.4 18.1,13.2" fill="{color}"/></svg>'
    )


def render_og(locale: str) -> None:
    content = locale_content(locale)
    eyebrow = [str(word) for word in content["eyebrow"]]  # type: ignore[index]
    lines = split_headline(eyebrow)
    headline_parts: list[str] = []
    for index, line in enumerate(lines):
        outline = index == len(lines) - 1 and len(lines) > 1
        class_name = ' class="outline"' if outline else ""
        headline_parts.append(f"<span{class_name}>{line}</span>")
    headline = "".join(headline_parts)

    main_photo = first_existing(MAIN_PHOTOS)
    second_photo = first_existing(SECOND_PHOTOS)

    html_text = OG_TEMPLATE.substitute(
        locale=locale,
        font_faces=font_faces(),
        grain=GRAIN,
        ink=INK,
        ink_deep=INK_DEEP,
        paper=PAPER,
        paper_light=PAPER_LIGHT,
        cream_bright=CREAM_BRIGHT,
        cream=None,
        red=RED,
        gold=GOLD,
        stage_photo=photo_url(first_existing(("hero-room", "play-billiard")), "ink"),
        code=str(content["code"]),
        kicker1=str(content["kicker1"]),
        kicker2=str(content["kicker2"]),
        city=str(content["city"]),
        cta=str(content["cta"]),
        headline=headline,
        tagline=str(content["tagline"]),
        hours=str(content["hours"]),
        photo_a=photo_url(main_photo, "ink"),
        photo_b=photo_url(second_photo, "halftone"),
        blob=blob_wordmark_svg(INK, PAPER),
        sticker_blob=str(content["kicker2"]),
        star_gold=star_svg(58, INK),
        ticker=ticker_html([str(item) for item in content["ticker"]]),  # type: ignore[index]
        phone=str(content["phone"]),
    )

    out = PUBLIC / "og" / f"{locale}.png"
    run_chrome(html_text, f"og-{locale}", 1200, 630, out)
    optimise_png(out)
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KiB)")


# --------------------------------------------------------------------------- #
# Icons: blobby M mark (paper tile) and the ball+M brand mark
# --------------------------------------------------------------------------- #

ICON_TEMPLATE = Template(
    """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Mell icon</title>
<style>
* { margin: 0; padding: 0; }
html, body { width: $size px; height: $size px; overflow: hidden; background: $paper; }
.canvas {
  position: relative; width: $size px; height: $size px;
  display: flex; align-items: center; justify-content: center;
  background: $paper;
}
.mark { position: relative; width: $mark_size px; height: $mark_size px; }
</style>
</head>
<body>
<div class="canvas"><div class="mark">$mark</div></div>
</body>
</html>
"""
)

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Mell">
<rect width="64" height="64" rx="13" fill="#e9e1cf"/>
<g transform="translate(3.3 6) scale(0.16) translate(-48 0)">
  <g transform="rotate(-1.5 230 210)">
    <path d="M 110 300 L 110 120 L 230 268 L 350 120 L 350 300" stroke="#16130f" stroke-width="108" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="110" cy="120" r="56" fill="#16130f"/>
    <circle cx="350" cy="120" r="56" fill="#16130f"/>
    <circle cx="230" cy="268" r="58" fill="#16130f"/>
  </g>
</g>
</svg>
"""

BLOB_MARK_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="360" height="400" viewBox="0 0 360 400" role="img" aria-label="Mell">
<g transform="translate(-48 0)">
  <g transform="rotate(-1.5 230 210)">
    <path d="M 110 300 L 110 120 L 230 268 L 350 120 L 350 300" stroke="#16130f" stroke-width="108" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="110" cy="120" r="56" fill="#16130f"/>
    <circle cx="350" cy="120" r="56" fill="#16130f"/>
    <circle cx="230" cy="268" r="58" fill="#16130f"/>
  </g>
</g>
</svg>
"""


def render_icon(size: int, mark_scale: float, out: Path) -> None:
    html_text = ICON_TEMPLATE.substitute(
        size=size,
        paper=PAPER,
        grain=GRAIN,
        mark_size=round(size * mark_scale),
        mark=blob_m_mark_svg(round(size * mark_scale)),
    )
    run_chrome(html_text, f"icon-{size}", size, size, out)
    optimise_png(out, budget_kib=80)
    print(f"wrote {out.relative_to(ROOT)} ({size}x{size})")


def generate_icons() -> None:
    (PUBLIC / "brand").mkdir(parents=True, exist_ok=True)
    (PUBLIC / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")
    print(f"wrote public/favicon.svg ({len(FAVICON_SVG)} bytes)")
    (PUBLIC / "brand" / "blob-mark.svg").write_text(BLOB_MARK_SVG, encoding="utf-8")
    print("wrote public/brand/blob-mark.svg")
    (PUBLIC / "brand" / "mell-mark.svg").write_text(ball_mark_svg(48), encoding="utf-8")
    print("wrote public/brand/mell-mark.svg")
    render_icon(512, 0.7, PUBLIC / "icon.png")
    render_icon(180, 0.72, PUBLIC / "apple-icon.png")


# --------------------------------------------------------------------------- #
# Entry point
# --------------------------------------------------------------------------- #


def check_chrome() -> None:
    if not Path(CHROME).exists():
        raise SystemExit(
            f"Google Chrome not found at {CHROME}. Set CHROME_BIN to a Chrome/Chromium binary."
        )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--og-only", action="store_true", help="only regenerate Open Graph cards")
    parser.add_argument(
        "--icons-only", action="store_true", help="only regenerate favicon and app icons"
    )
    args = parser.parse_args()
    if args.og_only and args.icons_only:
        raise SystemExit("choose at most one of --og-only / --icons-only")

    check_chrome()
    CACHE.mkdir(parents=True, exist_ok=True)

    if not args.og_only:
        generate_icons()
    if not args.icons_only:
        (PUBLIC / "og").mkdir(parents=True, exist_ok=True)
        for locale in LOCALES:
            render_og(locale)
    print("done")


if __name__ == "__main__":
    sys.exit(main())
