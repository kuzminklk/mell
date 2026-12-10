#!/usr/bin/env python3
"""Derive duotone / halftone print reprints of the venue photography.

Reads the committed originals in ``public/images/*.webp`` (untouched) and writes
deterministic, optimised reprints to ``public/images/duotone/``:

    <name>-red.webp       ink -> billiard-red duotone (for paper and ink bands)
    <name>-cream.webp     ink -> warm cream duotone (soft paper print)
    <name>-halftone.webp  coarse dot-screen reprint (ink + cream dots, red base)

Used by the ``Photo`` component via ``duotone="red|cream|halftone"``: the file
name is derived from the original asset name, so ``src/content/media.ts`` keeps
its intrinsic dimensions untouched. Only Pillow is required; no network.

Run from the repository root:

    python3 scripts/generate-duotone.py            # all photos, all variants
    python3 scripts/generate-duotone.py --only hero-room play-ps5
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "images"
OUT = SOURCE / "duotone"

MAX_SIDE = 1400
TARGET_BYTES = 120 * 1024
QUALITY = 80

# Brand colours (mirror src/styles/tokens.css; generated assets may hold raw
# values — the UI itself never does).
INK = (10, 9, 11)
RED_DEEP = (104, 14, 22)
RED_BRIGHT = (255, 59, 63)
PAPER = (244, 235, 221)
PAPER_BRIGHT = (255, 248, 236)
PAPER_MID = (120, 106, 94)

# Key photography for the v2 poster collage. Names are the committed originals;
# any missing file is skipped with a warning so the script stays safe.
PHOTOS = (
    "hero-room",
    "hero-billiard",
    "hero-controller",
    "hero-barista",
    "play-billiard",
    "play-ps5",
    "menu-burger",
    "menu-pasta",
    # All twelve gallery photos: the gallery contact sheet and the overlapping
    # collage bands pick reprints by index, so keep the full set available.
    "gallery-01",
    "gallery-02",
    "gallery-03",
    "gallery-04",
    "gallery-05",
    "gallery-06",
    "gallery-07",
    "gallery-08",
    "gallery-09",
    "gallery-10",
    "gallery-11",
    "gallery-12",
)

VARIANTS = ("red", "cream", "halftone")


def load_gray(name: str) -> Image.Image | None:
    path = SOURCE / f"{name}.webp"
    if not path.exists():
        print(f"  ! missing {path.name}, skipped")
        return None
    with Image.open(path) as image:
        rgb = image.convert("RGB")
    width, height = rgb.size
    scale = min(1.0, MAX_SIDE / max(width, height))
    if scale < 1.0:
        rgb = rgb.resize((round(width * scale), round(height * scale)), Image.LANCZOS)
    gray = ImageOps.grayscale(rgb)
    # Normalise the print range so dark venue photos still read on paper.
    return ImageOps.autocontrast(gray, cutoff=1)


def duotone(gray: Image.Image, black: tuple, mid: tuple, white: tuple) -> Image.Image:
    return ImageOps.colorize(gray, black=black, mid=mid, white=white)


HALFTONE_MAX_SIDE = 1000


def halftone(gray: Image.Image, cell: int = 6) -> Image.Image:
    """Coarse dot screen: bright areas become bigger cream dots on ink.

    The dot pass is blended with the red duotone so the subject survives the
    screen at poster size instead of turning into abstract texture.
    """
    width, height = gray.size
    grid = gray.resize((max(1, width // cell), max(1, height // cell)), Image.BOX)
    dots = Image.new("RGB", (width, height), INK)
    draw = ImageDraw.Draw(dots)
    pixels = grid.load()
    grid_w, grid_h = grid.size
    for gy in range(grid_h):
        for gx in range(grid_w):
            light = pixels[gx, gy] / 255.0
            radius = light * cell * 0.72
            if radius < 0.35:
                continue
            cx = gx * cell + cell / 2
            cy = gy * cell + cell / 2
            draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=PAPER_BRIGHT)
    base = duotone(gray, INK, RED_DEEP, RED_BRIGHT)
    return Image.blend(base, dots, 0.42)


def save_webp(image: Image.Image, path: Path) -> int:
    """Write WebP under the size budget, lowering quality then dimensions."""
    path.parent.mkdir(parents=True, exist_ok=True)
    working = image
    for scale in (1.0, 0.9, 0.8, 0.7):
        if scale < 1.0:
            working = image.resize(
                (round(image.width * scale), round(image.height * scale)), Image.LANCZOS
            )
        for quality in (QUALITY, QUALITY - 8, QUALITY - 16, QUALITY - 26):
            working.save(path, format="WEBP", quality=max(quality, 46), method=6)
            if path.stat().st_size <= TARGET_BYTES:
                return path.stat().st_size
    return path.stat().st_size


def render(name: str) -> list[str]:
    gray = load_gray(name)
    if gray is None:
        return []
    written: list[str] = []
    # Halftone is texture, not detail: cap its resolution so the dot screen
    # stays legible on the poster and the WebP stays inside the size budget.
    hscale = min(1.0, HALFTONE_MAX_SIDE / max(gray.size))
    halftone_gray = (
        gray
        if hscale == 1.0
        else gray.resize((round(gray.width * hscale), round(gray.height * hscale)), Image.LANCZOS)
    )
    variants = {
        "red": duotone(gray, INK, RED_DEEP, RED_BRIGHT),
        "cream": duotone(gray, INK, PAPER_MID, PAPER_BRIGHT),
        "halftone": halftone(halftone_gray),
    }
    for variant in VARIANTS:
        path = OUT / f"{name}-{variant}.webp"
        size = save_webp(variants[variant], path)
        written.append(f"{path.name} {path.stat().st_size // 1024} KiB")
        print(f"    {path.name:32s} {path.stat().st_size // 1024:>4} KiB")
    return written


def check_manifest() -> int:
    """Validate the expected reprint set: presence, aspect ratio and budget."""
    problems: list[str] = []
    expected = 0
    largest = 0
    for base in PHOTOS:
        source = SOURCE / f"{base}.webp"
        if not source.exists():
            problems.append(f"missing source photo: public/images/{base}.webp")
            continue
        with Image.open(source) as photo:
            source_width, source_height = photo.size
        for variant in VARIANTS:
            expected += 1
            path = OUT / f"{base}-{variant}.webp"
            if not path.exists():
                problems.append(f"missing reprint: {path.relative_to(ROOT)}")
                continue
            size = path.stat().st_size
            largest = max(largest, size)
            if size > TARGET_BYTES:
                problems.append(f"over budget: {path.name} {size // 1024} KiB")
            with Image.open(path) as image:
                width, height = image.size
            aspect_source = source_width / source_height
            aspect_print = width / height
            if abs(aspect_print - aspect_source) / aspect_source > 0.01:
                problems.append(
                    f"aspect mismatch: {path.name} {width}x{height} vs source "
                    f"{source_width}x{source_height}"
                )
    actual = {path.name for path in OUT.glob("*.webp")}
    expected_names = {f"{base}-{variant}.webp" for base in PHOTOS for variant in VARIANTS}
    extras = sorted(actual - expected_names)
    if len(actual) != expected:
        problems.append(
            f"file count {len(actual)} != expected {expected}"
            + (f" (extras: {', '.join(extras[:6])})" if extras else "")
        )
    print(f"check: {len(PHOTOS)} bases x {len(VARIANTS)} variants = {expected} expected files")
    print(f"check: {len(actual)} files present, largest {largest // 1024} KiB, budget {TARGET_BYTES // 1024} KiB")
    if problems:
        print("check: FAILED")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("check: OK — every reprint exists, keeps the source aspect ratio and fits the budget")
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--only",
        nargs="+",
        metavar="NAME",
        help="regenerate only these original photo names (e.g. hero-room play-ps5)",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="verify the expected reprint manifest (presence, aspect, size budget) and exit",
    )
    args = parser.parse_args()
    if args.check:
        raise SystemExit(check_manifest())

    names = tuple(args.only) if args.only else PHOTOS
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for name in names:
        print(f"  {name}")
        total += len(render(name))
    largest = max((p.stat().st_size for p in OUT.glob("*.webp")), default=0)
    print(f"\n✔ {total} reprints in {OUT.relative_to(ROOT)} (largest {largest // 1024} KiB)")


if __name__ == "__main__":
    main()
