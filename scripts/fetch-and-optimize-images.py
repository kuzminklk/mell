#!/usr/bin/env python3
"""Rebuild the locally committed venue photography in ``public/images``.

Every photograph is a still from the venue's own public Instagram account,
``@cafe_mell_loungebar``. The script is deterministic: it reads the source
JPEGs from the git-ignored cache ``.cache/ig``, applies the documented crop /
exposure adjustments below, resizes the result and writes one optimized WebP
per asset. Stale generated files are removed, and the set is checked against
``src/content/media.ts`` so the two never drift apart.

Source cache
------------
The raw Instagram JPEGs are not committed (they are large and not ours to
redistribute as originals). To rebuild the site photography, save the listed
posts from ``https://www.instagram.com/cafe_mell_loungebar`` as
``.cache/ig/<post-code>_<media-index>.jpg`` using the file names in
``SOURCES`` below, then run::

    python3 scripts/fetch-and-optimize-images.py

Add ``--check`` to verify the committed WebP set without writing anything.

Crediting
---------
``docs/design/image-credits.md`` documents the post code, publication date and
what was changed (crop / exposure) for every asset. Keep the two files in sync
when adding a photograph.

Photography rules (see AGENTS.md):
- only genuine venue photography — never stock, AI imagery or third-party art;
- never hotlink Instagram CDN URLs;
- prefer clean frames: social-video captions, promos and posters are excluded,
  and the old baked-in account watermark is cropped out where it appears;
- WebP only, intrinsic dimensions recorded in ``src/content/media.ts``.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "ig"
IMAGES = ROOT / "public" / "images"
MEDIA_TS = ROOT / "src" / "content" / "media.ts"
MANIFEST = ROOT / ".cache" / "images-manifest.json"

MAX_WIDTH = 1200
WEBP_QUALITY = 82
WEBP_METHOD = 6

# Prefixes of files this script owns. Anything matching a prefix that is not in
# ASSETS is considered stale output and is deleted.
MANAGED_PREFIXES = ("hero-", "play-", "menu-", "events-", "visit-", "gallery-")

# Source photographs: Instagram post code -> metadata. ``file`` is the cache
# file name; ``date`` is the post publication date; ``scene`` documents what the
# photograph shows for the credits file.
SOURCES: dict[str, dict[str, str]] = {
    "Ce0tT2PIzSs": {
        "file": "Ce0tT2PIzSs_0.jpg",
        "date": "2022-06-15",
        "scene": "White pyramid balls and a cue on green cloth",
    },
    "Cg8uDRUIDJ2": {
        "file": "Cg8uDRUIDJ2_2.jpg",
        "date": "2022-08-07",
        "scene": "Billiard hall with players during a master class",
    },
    "ChZLaD-okvK": {
        "file": "ChZLaD-okvK_0.jpg",
        "date": "2022-08-18",
        "scene": "Red-lit hall, pool tables and the neon wall sign",
    },
    "ChvQ7a8INnc": {
        "file": "ChvQ7a8INnc_1.jpg",
        "date": "2022-08-26",
        "scene": "Burger, nuggets and fries on a board",
    },
    "CiIRUk5oMG7": {
        "file": "CiIRUk5oMG7_0.jpg",
        "date": "2022-09-05",
        "scene": "Guests around the red table-football table",
    },
    "CjP-NSPIggS": {
        "file": "CjP-NSPIggS_1.jpg",
        "date": "2022-10-03",
        "scene": "Club sandwich with chicken on a wooden board",
    },
    "DYCR1kyikqP": {
        "file": "DYCR1kyikqP_0.jpg",
        "date": "2026-05-07",
        "scene": "Hands holding a DualSense controller",
    },
    "DZ5P74oKQWM": {
        "file": "DZ5P74oKQWM_0.jpg",
        "date": "2026-06-22",
        "scene": "Waiter carrying a plate of appetizers",
    },
    "DZJ_nNYKIDc": {
        "file": "DZJ_nNYKIDc_0.jpg",
        "date": "2026-06-04",
        "scene": "Red pocket-billiard table and the red table-football table",
    },
    "DZNPO-7ishL": {
        "file": "DZNPO-7ishL_3.jpg",
        "date": "2026-06-05",
        "scene": "Berry dessert in a coupe glass",
    },
    "DZNPO-7ishL-desert": {
        "file": "DZNPO-7ishL_3.jpg",
        "date": "2026-06-05",
        "scene": "Berry dessert in a coupe glass",
    },
    "DZNPO-7ishL-drink": {
        "file": "DZNPO-7ishL_4.jpg",
        "date": "2026-06-05",
        "scene": "Chocolate milkshake in a tall glass",
    },
    "DZVTenQig9e-craft": {
        "file": "DZVTenQig9e_2.jpg",
        "date": "2026-06-08",
        "scene": "Bar craft: a hand with a knife over an open flame",
    },
    "DZVTenQig9e-hookah": {
        "file": "DZVTenQig9e_5.jpg",
        "date": "2026-06-08",
        "scene": "Hands preparing a hookah in warm light",
    },
    "DaSnfc-qmyj": {
        "file": "DaSnfc-qmyj_0.jpg",
        "date": "2026-07-02",
        "scene": "UNO cards and table games on a venue table",
    },
    "DfHsmy7KE7F": {
        "file": "DfHsmy7KE7F_0.jpg",
        "date": "2026-10-30",
        "scene": "DualSense controller in warm bar light",
    },
}

# Outputs: public file name -> source key and processing options.
# ``crop`` is a PIL box (left, top, right, bottom) in source pixels.
# ``brightness`` / ``contrast`` are multiplicative exposure adjustments that
# only lift the darkest frames to a usable level; everything else ships as shot.
ASSETS: list[dict] = [
    {"out": "hero-room", "source": "Cg8uDRUIDJ2", "crop": (0, 0, 1440, 730)},
    {"out": "hero-billiard", "source": "DZJ_nNYKIDc"},
    {"out": "hero-controller", "source": "DfHsmy7KE7F"},
    {"out": "hero-barista", "source": "DZ5P74oKQWM"},
    {"out": "play-billiard", "source": "Ce0tT2PIzSs"},
    {"out": "play-ps5", "source": "DYCR1kyikqP"},
    {
        "out": "menu-burger",
        "source": "ChvQ7a8INnc",
        "crop": (240, 560, 1240, 1720),
        "brightness": 1.08,
    },
    {"out": "menu-pasta", "source": "CjP-NSPIggS"},
    {"out": "menu-drink", "source": "DZNPO-7ishL-drink"},
    {"out": "menu-dessert", "source": "DZNPO-7ishL-desert"},
    {"out": "events-table", "source": "Cg8uDRUIDJ2", "crop": (0, 0, 1440, 730)},
    {"out": "visit-entrance", "source": "ChZLaD-okvK", "crop": (0, 0, 1440, 1450)},
    {"out": "gallery-01", "source": "DZJ_nNYKIDc"},
    {"out": "gallery-02", "source": "DaSnfc-qmyj"},
    {"out": "gallery-03", "source": "DZ5P74oKQWM"},
    {"out": "gallery-04", "source": "Cg8uDRUIDJ2", "crop": (0, 0, 1440, 730)},
    {"out": "gallery-05", "source": "CjP-NSPIggS"},
    {
        "out": "gallery-06",
        "source": "ChvQ7a8INnc",
        "crop": (240, 560, 1240, 1720),
        "brightness": 1.08,
    },
    {"out": "gallery-07", "source": "DZNPO-7ishL-desert"},
    {"out": "gallery-08", "source": "DZNPO-7ishL-drink"},
    {"out": "gallery-09", "source": "DfHsmy7KE7F"},
    {"out": "gallery-10", "source": "DZVTenQig9e-craft"},
    {
        "out": "gallery-11",
        "source": "DZVTenQig9e-hookah",
        "brightness": 1.5,
        "contrast": 1.05,
    },
    {"out": "gallery-12", "source": "CiIRUk5oMG7"},
]

EXPECTED_OUTPUTS = {asset["out"] for asset in ASSETS}


def render(asset: dict) -> Image.Image:
    """Open, crop, adjust and resize one source photograph."""
    source = SOURCES[asset["source"]]
    path = CACHE / source["file"]
    if not path.exists():
        raise SystemExit(
            f"missing source photo: {path}\n"
            "Save the listed Instagram post into .cache/ig (see the module docstring)."
        )

    image = Image.open(path).convert("RGB")
    if crop := asset.get("crop"):
        image = image.crop(crop)
    if brightness := asset.get("brightness"):
        image = ImageEnhance.Brightness(image).enhance(brightness)
    if contrast := asset.get("contrast"):
        image = ImageEnhance.Contrast(image).enhance(contrast)

    if image.width > MAX_WIDTH:
        height = round(image.height * MAX_WIDTH / image.width)
        image = image.resize((MAX_WIDTH, height), Image.Resampling.LANCZOS)
    return image


def encoded_path(out: str) -> Path:
    return IMAGES / f"{out}.webp"


def clean_stale() -> list[str]:
    """Delete generated WebP files that are no longer part of the manifest."""
    removed: list[str] = []
    for path in sorted(IMAGES.glob("*.webp")):
        if path.stem in EXPECTED_OUTPUTS:
            continue
        if path.stem.startswith(MANAGED_PREFIXES):
            path.unlink()
            removed.append(path.name)
    return removed


def media_asset_names() -> set[str]:
    """Asset names referenced by ``src/content/media.ts``."""
    if not MEDIA_TS.exists():
        return set()
    text = MEDIA_TS.read_text(encoding="utf-8")
    return set(__import__("re").findall(r"asset\('([^']+)'", text))


def write(asset: dict) -> dict:
    image = render(asset)
    path = encoded_path(asset["out"])
    image.save(
        path,
        format="WEBP",
        quality=WEBP_QUALITY,
        method=WEBP_METHOD,
    )
    source = SOURCES[asset["source"]]
    return {
        "asset": asset["out"],
        "file": path.name,
        "source": asset["source"],
        "postDate": source["date"],
        "scene": source["scene"],
        "crop": asset.get("crop"),
        "brightness": asset.get("brightness"),
        "contrast": asset.get("contrast"),
        "width": image.width,
        "height": image.height,
        "bytes": path.stat().st_size,
    }


def main(argv: list[str]) -> int:
    check_only = "--check" in argv
    IMAGES.mkdir(parents=True, exist_ok=True)

    if check_only:
        missing = [out for out in EXPECTED_OUTPUTS if not encoded_path(out).exists()]
        if missing:
            print("missing generated photos: " + ", ".join(sorted(missing)), file=sys.stderr)
            return 1
        referenced = media_asset_names()
        orphaned = sorted(EXPECTED_OUTPUTS - referenced)
        unknown = sorted(referenced - EXPECTED_OUTPUTS)
        if orphaned:
            print("not referenced by src/content/media.ts: " + ", ".join(orphaned), file=sys.stderr)
            return 1
        if unknown:
            print("referenced by src/content/media.ts but not generated: " + ", ".join(unknown), file=sys.stderr)
            return 1
        print(f"✔ {len(EXPECTED_OUTPUTS)} photography assets are present and in sync with media.ts")
        return 0

    records = [write(asset) for asset in ASSETS]
    removed = clean_stale()

    manifest = {
        "generatedBy": "scripts/fetch-and-optimize-images.py",
        "account": "https://www.instagram.com/cafe_mell_loungebar",
        "maxWidth": MAX_WIDTH,
        "webpQuality": WEBP_QUALITY,
        "removed": removed,
        "assets": records,
    }
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    total = sum(record["bytes"] for record in records)
    print(f"wrote {len(records)} WebP files ({total / 1024:.0f} KiB total) to public/images")
    for record in records:
        note = ""
        if record["crop"]:
            note += " crop"
        if record["brightness"]:
            note += f" brightness×{record['brightness']}"
        if record["contrast"]:
            note += f" contrast×{record['contrast']}"
        print(
            f"  {record['file']:22s} {record['width']:4d}x{record['height']:<4d} "
            f"{record['bytes'] / 1024:6.1f} KiB  ← {record['source']} {record['postDate']}{note}"
        )
    if removed:
        print("removed stale files: " + ", ".join(removed))
    print(f"manifest: {MANIFEST.relative_to(ROOT)}")

    unknown = sorted(media_asset_names() - EXPECTED_OUTPUTS)
    if unknown:
        print(
            "warning: media.ts references assets this script does not generate: " + ", ".join(unknown),
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
