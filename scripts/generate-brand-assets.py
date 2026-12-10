#!/usr/bin/env python3
"""Generate the Mell brand assets from the real site fonts and photography.

Outputs (all committed, regenerated on demand, no network in the shipped site):

  public/favicon.svg            ink tile, red billiard ball, cream M
  public/icon.png               512x512 app icon (same artwork, raster)
  public/apple-icon.png         180x180 apple touch icon (opaque)
  public/brand/mell-mark.svg    transparent red-ball mark for reuse
  public/og/ru.png              1200x630 Open Graph cards, one per locale
  public/og/be.png
  public/og/en.png

How it works: the script composes small standalone HTML documents in
.cache/brand-render/ that load the site's self-hosted WOFF2 families
(Unbounded, Golos Text, Caveat, JetBrains Mono) from public/fonts and the
venue WebP photography from public/images, then rasterises them with headless
Chrome. Chrome is a local renderer only — no page assets are fetched from the
network. OG copy is read from messages/{locale}.json (with per-locale fallbacks)
so it tracks the catalogues; the lowercase "lounge bar" descriptor and the
"MELL" wordmark are brand exceptions.

Requires: Pillow (preinstalled) and Google Chrome (`CHROME_BIN` overrides the
default /usr/bin/google-chrome). Run: python3 scripts/generate-brand-assets.py
Use --og-only / --icons-only to regenerate one set (scripts/generate-og.py is a
thin alias for --og-only).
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
MESSAGES = ROOT / "messages"
CACHE = ROOT / ".cache" / "brand-render"
CHROME = os.environ.get("CHROME_BIN", "/usr/bin/google-chrome")
CHROME_PROFILE = Path("/tmp/dsg-chrome")

# Brand palette — mirrors src/styles/tokens.css. Generated assets are the one
# place raw colour literals are allowed outside the token file.
INK = "#0a090b"
INK_DEEP = "#050405"
INK_RAISED = "#110f12"
CREAM = "#f4ebdd"
CREAM_BRIGHT = "#fff8ec"
CREAM_DIM = "#cdbfad"
RED = "#d8232f"
RED_BRIGHT = "#ff3b3f"
RED_DEEP = "#8f0f1a"
GOLD = "#e9a13b"
GOLD_BRIGHT = "#f6c46a"

LOCALES = ("ru", "be", "en")

# The Mell ball mark, kept identical to src/components/brand/MellMark.tsx
# (48-unit box, ball r=22, cream M stroke 3.2). Favicon and app icon rescale it.
MARK_BALL_R = 22
MARK_RING_R = 17.4
MARK_M_PATH = "M14 31V17.5l10 10 10-10V31"

# Per-locale OG copy fallbacks used only when messages/*.json lacks a key.
FALLBACKS: dict[str, dict[str, object]] = {
    "ru": {
        "kicker": "Лаунж-бар · Волковыск",
        "tagline": "Твоё любимое заведение в городе",
        "book": "Забронировать стол",
        "hand": "Пн, Чт–Вс с 14:00",
        "tag": "Русский · американский",
        "address": "Волковыск, ул. Зенитчиков, 19Б",
        "city": "Волковыск",
        "country": "Беларусь",
        "marquee": ["Бильярд", "PlayStation 5", "Настольный футбол", "Кальян", "Кухня и бар"],
        "code": "RU / 01",
        "headline_size": 56,
    },
    "be": {
        "kicker": "Лаўнж-бар · Ваўкавыск",
        "tagline": "Тваё любімае завядзенне ў горадзе",
        "book": "Забраніраваць стол",
        "hand": "Пн, Чц–Нд з 14:00",
        "tag": "Рускі · амерыканскі",
        "address": "Ваўкавыск, вул. Зенітчыкаў, 19Б",
        "city": "Ваўкавыск",
        "country": "Беларусь",
        "marquee": ["Більярд", "PlayStation 5", "Настольны футбол", "Кальян", "Кухня і бар"],
        "code": "BE / 01",
        "headline_size": 56,
    },
    "en": {
        "kicker": "Lounge bar · Volkovysk",
        "tagline": "Your favourite place in town",
        "book": "Book a table",
        "hand": "Mon, Thu–Sun from 14:00",
        "tag": "Russian · American",
        "address": "Volkovysk, Zienitchykau St 19B",
        "city": "Volkovysk",
        "country": "Belarus",
        "marquee": ["Billiards", "PlayStation 5", "Table football", "Hookah", "Kitchen & bar"],
        "code": "EN / 01",
        "headline_size": 66,
    },
}

COUNTRY_FALLBACK = {"ru": "Беларусь", "be": "Беларусь", "en": "Belarus"}

# The venue is closed Tue-Wed; a "daily" claim must never reach a generated card,
# even if a catalogue has not caught up with the confirmed schedule yet.
STALE_DAILY_MARKERS = ("ежедневно", "штодзённа", "штодзенна", "daily")

# Venue photography, in preference order. The content owner may swap the
# curation; the first file that exists wins, so the script keeps working.
# Clean venue shots without baked-in promo text; first existing file wins.
MAIN_PHOTOS = ("play-billiard", "hero-billiard", "gallery-01", "gallery-04", "hero-barista")
SECOND_PHOTOS = ("hero-controller", "play-ps5", "hero-barista", "gallery-03")

GRAIN = (
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E"
    "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' "
    "stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' "
    "opacity='0.5'/%3E%3C/svg%3E\")"
)


# --------------------------------------------------------------------------- #
# Data helpers
# --------------------------------------------------------------------------- #


def read_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def pick(data: dict, dotted: str, fallback: object) -> object:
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
    """Read a plain string constant from src/lib/site.ts without importing it."""
    source = (ROOT / "src" / "lib" / "site.ts").read_text(encoding="utf-8")
    match = re.search(rf"{name}:\s*'([^']+)'", source)
    return match.group(1) if match else fallback


def relative_url(path: Path) -> str:
    """POSIX path of `path` relative to the render directory (for file:// use)."""
    return Path(os.path.relpath(path, CACHE)).as_posix()


def asset_url(name: str) -> str:
    path = IMAGES / f"{name}.webp"
    if not path.exists():
        raise SystemExit(f"missing venue photo: {path}")
    return relative_url(path)


def first_existing(names: tuple[str, ...]) -> str:
    for name in names:
        if (IMAGES / f"{name}.webp").exists():
            return name
    raise SystemExit(f"none of the venue photos exist in {IMAGES}: {', '.join(names)}")


def locale_content(locale: str) -> dict[str, object]:
    """Merge catalogue copy over the locale fallbacks for the OG card.

    The Be/En catalogues are still being translated while this asset pipeline
    runs; a value that is identical to Russian is treated as untranslated and
    the localized fallback below is used instead, so no Russian card ships in
    the wrong language. Once the translations land, the catalogue wins.
    """
    content = dict(FALLBACKS[locale])
    fallback = FALLBACKS[locale]
    data: dict = read_json(MESSAGES / f"{locale}.json") if (MESSAGES / f"{locale}.json").exists() else {}
    ru_data: dict = read_json(MESSAGES / "ru.json") if (MESSAGES / "ru.json").exists() else {}

    def localized(dotted: str, default: object) -> object:
        value = pick(data, dotted, default)
        if locale == "ru":
            return value
        # Untranslated guard: equal-to-Russian for any non-Russian locale, and
        # any Cyrillic value in the English card (a catalogue mid-translation).
        if ru_data and value == pick(ru_data, dotted, None):
            return default
        if locale == "en" and isinstance(value, str) and any(
            "\u0400" <= char <= "\u04ff" for char in value
        ):
            return default
        return value

    if data:
        content["kicker"] = localized("home.hero.kicker", fallback["kicker"])
        content["tagline"] = localized("home.hero.tagline", fallback["tagline"])
        content["book"] = localized("home.hero.book", fallback["book"])
        hand = str(localized("common.openFrom", fallback["hand"]))
        if any(marker in hand.lower() for marker in STALE_DAILY_MARKERS):
            hand = str(fallback["hand"])
        content["hand"] = hand
        content["city"] = localized("common.city", fallback["city"])
        content["country"] = COUNTRY_FALLBACK[locale]
        content["tag"] = localized("home.experiences.0.tag", fallback["tag"])
        content["address"] = localized("visitPage.address.text", fallback["address"])
        marquee = localized("home.hero.marquee", fallback["marquee"])
        if isinstance(marquee, list) and marquee:
            content["marquee"] = [str(item) for item in marquee]
    else:
        content["country"] = COUNTRY_FALLBACK[locale]
    content["phone"] = site_constant("phone", "+375 33 992 44 44")
    content["instagram"] = site_constant("instagramHandle", "@cafe_mell_loungebar")
    content["geo"] = "53.1535° N · 24.4583° E"
    return content


def split_headline(tagline: str) -> list[str]:
    """Balance the tagline into 2-3 display lines without awkward orphans."""
    words = tagline.split()
    if len(words) <= 2:
        return [tagline]
    line_count = 2 if len(tagline) <= 28 else 3
    line_count = min(line_count, len(words))
    if line_count == 2:
        best_lines = [tagline]
        best_score = len(tagline)
        for index in range(1, len(words)):
            lines = [" ".join(words[:index]), " ".join(words[index:])]
            score = max(len(line) for line in lines)
            if score < best_score:
                best_lines, best_score = lines, score
        return best_lines
    best_lines = [tagline]
    best_score = len(tagline)
    for first in range(1, len(words) - 1):
        for second in range(first + 1, len(words)):
            lines = [
                " ".join(words[:first]),
                " ".join(words[first:second]),
                " ".join(words[second:]),
            ]
            score = max(len(line) for line in lines)
            if score < best_score:
                best_lines, best_score = lines, score
    return best_lines


def headline_size(lines: list[str], tagline: str) -> int:
    """Fit the widest display line into the 640px hero column.

    Unbounded runs very wide, more so for uppercase Cyrillic than Latin, so the
    per-character factor is measured per script rather than guessed.
    """
    widest = max(len(line) for line in lines)
    factor = 0.94 if any("\u0400" <= char <= "\u04ff" for char in tagline) else 0.76
    # The outlined line runs with looser tracking, so leave it headroom.
    return max(38, min(64, int(600 / (widest * factor))))


def headline_html(tagline: str) -> str:
    lines = split_headline(tagline)
    parts: list[str] = []
    for index, line in enumerate(lines):
        if len(lines) == 1:
            kind = "solid"
        elif len(lines) == 2:
            kind = "solid" if index == 0 else "dim"
        else:
            kind = "dim" if index == 1 else "solid"
        parts.append(f'<span class="headline-line headline-line--{kind}">{line}</span>')
    return "".join(parts)


# --------------------------------------------------------------------------- #
# Fonts and rendering
# --------------------------------------------------------------------------- #

# (family, weight, cyrillic file, latin file, font-display unicode ranges)
FAMILIES = (
    ("Unbounded", "300 900", "unbounded"),
    ("Golos Text", "400 900", "golos-text"),
    ("Caveat", "400 700", "caveat"),
    ("JetBrains Mono", "400 700", "jetbrains-mono"),
)

UNICODE_CYRILLIC = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116"
UNICODE_LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2122"


def font_faces() -> str:
    """@font-face rules pointing at the site's own WOFF2 subsets."""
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
            url = relative_url(path)
            rules.append(
                "@font-face {"
                f"font-family: '{family}';"
                f"src: url('{url}') format('woff2');"
                f"font-weight: {weight};"
                "font-style: normal;"
                "font-display: block;"
                f"unicode-range: {unicode_range};"
                "}"
            )
    return "\n".join(rules)


def mark_svg(size: int, ball: str, mark: str, ring: str, with_tile: bool = False) -> str:
    """The Mell ball mark as inline SVG (kept in sync with MellMark.tsx)."""
    tile = (
        f'<rect width="48" height="48" rx="0" fill="{INK}"/>'
        if with_tile
        else ""
    )
    return f"""<svg width="{size}" height="{size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
{tile}
<circle cx="24" cy="24" r="{MARK_BALL_R}" fill="{ball}"/>
<circle cx="24" cy="24" r="{MARK_RING_R}" stroke="{ring}" stroke-opacity="0.3" stroke-width="0.8"/>
<path d="M12.5 17.5a14.5 14.5 0 0 1 18-5.4" stroke="{ring}" stroke-opacity="0.22" stroke-linecap="round" stroke-width="1.4"/>
<path d="{MARK_M_PATH}" stroke="{mark}" stroke-linejoin="miter" stroke-linecap="square" stroke-width="3.2"/>
</svg>"""


def run_chrome(html_text: str, name: str, width: int, height: int, out_path: Path) -> None:
    """Rasterise a local HTML document with headless Chrome."""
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
            "headless Chrome failed to write "
            f"{out_path}\nstdout: {result.stdout[-2000:]}\nstderr: {result.stderr[-2000:]}"
        )
    with Image.open(out_path) as image:
        actual = image.size
    if actual != (width, height):
        raise SystemExit(f"{out_path} rendered {actual}, expected {(width, height)}")


def optimise_png(path: Path) -> None:
    with Image.open(path) as image:
        image = image.convert("RGB")
        image.save(path, format="PNG", optimize=True)


# --------------------------------------------------------------------------- #
# Open Graph cards
# --------------------------------------------------------------------------- #

OG_TEMPLATE = Template(
    """<!doctype html>
<html lang="$locale">
<head>
<meta charset="utf-8">
<title>Mell · $locale</title>
<style>
$font_faces
:root {
  --ink: $ink;
  --ink-deep: $ink_deep;
  --ink-raised: $ink_raised;
  --cream: $cream;
  --cream-bright: $cream_bright;
  --cream-dim: $cream_dim;
  --red: $red;
  --red-bright: $red_bright;
  --red-deep: $red_deep;
  --gold: $gold;
  --gold-bright: $gold_bright;
  --line: rgba(244, 235, 221, 0.16);
  --line-strong: rgba(244, 235, 221, 0.34);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; background: var(--ink); }
body {
  font-family: 'Golos Text', sans-serif;
  color: var(--cream);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.canvas {
  position: relative;
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background:
    radial-gradient(ellipse 62% 80% at 84% 16%, rgba(216, 35, 47, 0.22), transparent 64%),
    radial-gradient(ellipse 52% 58% at 6% 96%, rgba(233, 161, 59, 0.11), transparent 70%),
    var(--ink);
}
.grain::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: $grain;
  opacity: 0.06;
  mix-blend-mode: overlay;
}
.topbar {
  position: absolute;
  top: 42px;
  left: 52px;
  right: 52px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.brand { display: flex; align-items: center; gap: 15px; }
.brand-text { display: flex; flex-direction: column; gap: 7px; }
.wordmark {
  font-family: 'Unbounded', sans-serif;
  font-weight: 900;
  font-size: 30px;
  line-height: 0.78;
  letter-spacing: -0.045em;
  color: var(--cream);
  text-transform: uppercase;
}
.brand-sub {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: var(--gold);
}
.meta {
  text-align: right;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  line-height: 1.9;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(244, 235, 221, 0.62);
}
.meta b { color: var(--cream); font-weight: 600; display: block; letter-spacing: 0.2em; }
.hairline {
  position: absolute;
  top: 112px;
  left: 52px;
  right: 52px;
  height: 1px;
  background: var(--line);
}
.hero { position: absolute; top: 158px; left: 52px; width: 640px; }
.kicker {
  display: flex;
  align-items: center;
  gap: 13px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--gold);
}
.kicker::before { content: ''; width: 34px; height: 1px; background: currentColor; }
.headline {
  margin-top: 22px;
  font-family: 'Unbounded', sans-serif;
  font-weight: 800;
  font-size: $headline_size;
  line-height: 1.06;
  letter-spacing: -0.045em;
  text-transform: uppercase;
}
.headline-line { display: block; }
.headline-line--solid {
  background: linear-gradient(180deg, var(--cream-bright) 24%, var(--cream-dim) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.headline-line--dim {
  color: var(--cream-dim);
}
.facts {
  margin-top: 20px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(244, 235, 221, 0.56);
}
.hand {
  display: inline-block;
  margin-top: 20px;
  font-family: 'Caveat', cursive;
  font-size: 34px;
  font-weight: 500;
  line-height: 1;
  color: var(--gold-bright);
  transform: rotate(-2deg);
}
.chips { position: absolute; top: 512px; left: 52px; display: flex; align-items: center; gap: 12px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background: var(--red);
  color: var(--cream-bright);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transform: rotate(-2deg);
  box-shadow: 0 10px 22px -14px rgba(0, 0, 0, 0.9);
}
.chip--gold { background: var(--gold); color: var(--ink-deep); transform: rotate(1.6deg); }
.collage { position: absolute; top: 128px; right: 40px; width: 476px; height: 436px; }
.block-red {
  position: absolute;
  top: 34px;
  right: 16px;
  width: 292px;
  height: 372px;
  background: var(--red);
  transform: rotate(-2.4deg);
}
.block-gold {
  position: absolute;
  left: 30px;
  bottom: 26px;
  width: 214px;
  height: 252px;
  background: var(--gold);
  transform: rotate(2.2deg);
}
.photo-main {
  position: absolute;
  top: 0;
  right: 38px;
  width: 268px;
  height: 350px;
  border: 1px solid var(--line-strong);
  background: var(--ink-raised);
  transform: rotate(3.2deg);
  box-shadow: 10px 10px 0 -2px var(--red-bright), 0 44px 90px -44px #000;
  overflow: hidden;
}
.photo-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(0.32) sepia(0.34) saturate(1.2) contrast(1.1) brightness(1.12);
}
.photo-second {
  position: absolute;
  left: 8px;
  bottom: 0;
  width: 212px;
  height: 248px;
  border: 1px solid var(--line-strong);
  background: var(--ink);
  transform: rotate(-5deg);
  box-shadow: 9px 9px 0 -2px var(--gold), 0 40px 80px -40px #000;
  overflow: hidden;
}
.photo-second img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(0.25) sepia(0.32) saturate(1.35) contrast(1.12) brightness(0.92);
}
.tape {
  position: absolute;
  top: 196px;
  left: -14px;
  padding: 9px 16px;
  background: var(--cream);
  color: var(--ink-deep);
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transform: rotate(-6deg);
  clip-path: polygon(1.5% 0, 100% 2%, 98.5% 100%, 0 97%);
  box-shadow: 0 10px 22px -14px rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}
.star-gold { position: absolute; top: 296px; right: 4px; color: var(--gold); }
.star-red { position: absolute; top: 18px; left: 208px; color: var(--red-bright); opacity: 0.92; }
.star-cream { position: absolute; top: 96px; left: 236px; color: var(--cream); opacity: 0.55; }
.bottom {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  height: 64px;
  border-top: 1px solid var(--line);
  background: var(--ink-raised);
}
.ticker {
  display: flex;
  align-items: center;
  gap: 14px;
  overflow: hidden;
  padding-left: 52px;
  font-family: 'Unbounded', sans-serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cream-dim);
  white-space: nowrap;
}
.ticker i { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--red); }
.phone {
  margin-left: auto;
  padding-right: 52px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--cream);
  white-space: nowrap;
}
</style>
</head>
<body>
<div class="canvas grain">
  <div class="topbar">
    <div class="brand">
      $mark
      <div class="brand-text">
        <span class="wordmark">MELL</span>
        <span class="brand-sub">lounge bar</span>
      </div>
    </div>
    <div class="meta">
      <b>$city_label</b>
      $country<br>
      $instagram<br>
      $geo<br>
      $code
    </div>
  </div>
  <div class="hairline"></div>

  <div class="hero">
    <div class="kicker">$kicker</div>
    <div class="headline">$headline</div>
    <span class="hand">$hand</span>
    <div class="facts">$facts</div>
  </div>

  <div class="chips">
    <span class="chip">$book</span>
    <span class="chip chip--gold">$tag</span>
  </div>

  <div class="collage">
    <div class="block-red"></div>
    <div class="block-gold"></div>
    <figure class="photo-main"><img src="$main_photo" alt=""></figure>
    <figure class="photo-second"><img src="$second_photo" alt=""></figure>
    <span class="tape">$tape</span>
    <span class="star-red">$star_red</span>
    <span class="star-gold">$star_gold</span>
  </div>

  <div class="bottom">
    <div class="ticker">$ticker</div>
    <div class="phone">$phone</div>
  </div>
</div>
</body>
</html>
"""
)


def ticker_html(items: list[str]) -> str:
    parts: list[str] = []
    for index, item in enumerate(items):
        if index:
            parts.append("<i></i>")
        parts.append(f"<span>{item}</span>")
    return "".join(parts)


def render_og(locale: str) -> None:
    content = locale_content(locale)
    tagline = str(content["tagline"])
    services = [str(item) for item in content["marquee"]][:5]  # type: ignore[index]
    kicker = str(content["kicker"])
    city = str(content["city"])
    tagline_upper = tagline
    star_svg = (
        '<svg width="{size}" height="{size}" viewBox="0 0 40 40" aria-hidden="true">'
        '<polygon points="20,0 23.2,13.9 34.6,5.4 26.1,16.8 40,20 26.1,23.2 34.6,34.6 '
        '23.2,26.1 20,40 16.8,26.1 5.4,34.6 13.9,23.2 0,20 13.9,16.8 5.4,5.4 16.8,13.9" '
        'fill="currentColor"/></svg>'
    )

    def star(size: int) -> str:
        return star_svg.format(size=size)

    html_text = OG_TEMPLATE.substitute(
        locale=locale,
        font_faces=font_faces(),
        ink=INK,
        ink_deep=INK_DEEP,
        ink_raised=INK_RAISED,
        cream=CREAM,
        cream_bright=CREAM_BRIGHT,
        cream_dim=CREAM_DIM,
        red=RED,
        red_bright=RED_BRIGHT,
        red_deep=RED_DEEP,
        gold=GOLD,
        gold_bright=GOLD_BRIGHT,
        grain=GRAIN,
        headline_size=f"{headline_size(split_headline(tagline_upper), tagline_upper)}px",
        headline=headline_html(tagline_upper),
        mark=mark_svg(46, RED, CREAM_BRIGHT, CREAM_BRIGHT),
        city_label=city,
        country=str(content["country"]),
        instagram=str(content["instagram"]),
        geo=str(content["geo"]),
        code=str(content["code"]),
        kicker=kicker,
        hand=str(content["hand"]),
        facts=str(content["address"]),
        tape=" · ".join(str(item) for item in content["marquee"][:2]),  # type: ignore[index]
        book=str(content["book"]),
        tag=str(content["tag"]),
        main_photo=asset_url(first_existing(MAIN_PHOTOS)),
        second_photo=asset_url(first_existing(SECOND_PHOTOS)),
        star_red=star(38),
        star_gold=star(64),
        ticker=ticker_html(services[:4]),
        phone=str(content["phone"]),
    )

    out = PUBLIC / "og" / f"{locale}.png"
    run_chrome(html_text, f"og-{locale}", 1200, 630, out)
    optimise_png(out)
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KiB)")


# --------------------------------------------------------------------------- #
# Icons and reusable mark
# --------------------------------------------------------------------------- #

ICON_TEMPLATE = Template(
    """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Mell icon</title>
<style>
* { margin: 0; padding: 0; }
html, body { width: $size px; height: $size px; overflow: hidden; background: $ink; }
.canvas {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: $size px;
  height: $size px;
  background:
    radial-gradient(ellipse 70% 70% at 50% 34%, rgba(216, 35, 47, 0.32), transparent 68%),
    $ink;
}
.badge {
  position: absolute;
  inset: $inset px;
  border: 1px solid rgba(233, 161, 59, 0.28);
}
</style>
</head>
<body>
<div class="canvas">
  <div class="badge"></div>
  $mark
</div>
</body>
</html>
"""
)

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Mell">
<rect width="64" height="64" rx="12" fill="#0a090b"/>
<g transform="translate(32 32) scale(1.18) translate(-24 -24)">
<circle cx="24" cy="24" r="22" fill="#d8232f"/>
<circle cx="24" cy="24" r="17.4" stroke="#fff8ec" stroke-opacity="0.3" stroke-width="0.8" fill="none"/>
<path d="M12.5 17.5a14.5 14.5 0 0 1 18-5.4" stroke="#fff8ec" stroke-opacity="0.22" stroke-linecap="round" stroke-width="1.4" fill="none"/>
<path d="M14 31V17.5l10 10 10-10V31" stroke="#fff8ec" stroke-linejoin="miter" stroke-linecap="square" stroke-width="3.2" fill="none"/>
</g>
</svg>
"""

BRAND_MARK_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="Mell ball mark">
<circle cx="24" cy="24" r="22" fill="#d8232f"/>
<circle cx="24" cy="24" r="17.4" stroke="#fff8ec" stroke-opacity="0.3" stroke-width="0.8" fill="none"/>
<path d="M12.5 17.5a14.5 14.5 0 0 1 18-5.4" stroke="#fff8ec" stroke-opacity="0.22" stroke-linecap="round" stroke-width="1.4" fill="none"/>
<path d="M14 31V17.5l10 10 10-10V31" stroke="#fff8ec" stroke-linejoin="miter" stroke-linecap="square" stroke-width="3.2" fill="none"/>
</svg>
"""


def render_icon(size: int, mark_scale: float, out: Path) -> None:
    """Render the ball mark on an ink tile at `size` px."""
    ball_size = round(size * mark_scale)
    html_text = ICON_TEMPLATE.substitute(
        size=size,
        ink=INK,
        inset=max(2, round(size * 0.055)),
        mark=mark_svg(ball_size, RED, CREAM_BRIGHT, CREAM_BRIGHT),
    )
    run_chrome(html_text, f"icon-{size}", size, size, out)
    optimise_png(out)
    print(f"wrote {out.relative_to(ROOT)} ({size}x{size})")


def generate_icons() -> None:
    (PUBLIC / "brand").mkdir(parents=True, exist_ok=True)
    (PUBLIC / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")
    print(f"wrote public/favicon.svg ({len(FAVICON_SVG)} bytes)")
    (PUBLIC / "brand" / "mell-mark.svg").write_text(BRAND_MARK_SVG, encoding="utf-8")
    print("wrote public/brand/mell-mark.svg")
    render_icon(512, 0.62, PUBLIC / "icon.png")
    render_icon(180, 0.62, PUBLIC / "apple-icon.png")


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
