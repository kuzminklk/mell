#!/usr/bin/env python3
"""Generate the v3 "Paper & Ink" monochrome print reprints.

Reads every committed original in ``public/images/*.webp`` (untouched) and
writes deterministic, optimised two-tone reprints to ``public/images/print/``:

    <name>-ink.webp       ink-on-paper duotone, high contrast (the default print)
    <name>-halftone.webp  coarse newsprint dot screen (paper base, ink dots)

Used by ``Photo`` via ``treatment="ink|halftone"``: the file name is derived from
the original asset name, so ``src/content/media.ts`` keeps its intrinsic
dimensions untouched. Only Pillow is required; no network.

Run from the repository root:

    python3 scripts/generate-print.py                 # all 24 photos, both variants
    python3 scripts/generate-print.py --only hero-room play-ps5
    python3 scripts/generate-print.py --check         # validate manifest/aspect/budget
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "images"
OUT = SOURCE / "print"

MAX_SIDE = 1400
TARGET_BYTES = 120 * 1024
QUALITY = 82

# v3 palette (mirrors src/styles/tokens.css; generated assets may hold raw hex).
INK = (22, 19, 15)  # #16130F
INK_SOFT = (61, 55, 46)  # #3D372E
INK_MID = (92, 83, 71)  # #5C5347
PAPER = (242, 235, 217)  # #F2EBD9
PAPER_WARM = (233, 225, 207)  # #E9E1CF
PAPER_DEEP = (222, 211, 188)  # #DED3BC

VARIANTS = ("ink", "halftone")


def originals() -> list[str]:
    """Every committed venue photo (the derived/ folders are excluded)."""
    names = [path.stem for path in sorted(SOURCE.glob("*.webp"))]
    if not names:
        raise SystemExit(f"no originals found in {SOURCE}")
    return names


PHOTOS = originals()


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
    gray = ImageOps.autocontrast(gray, cutoff=1)
    # A touch more contrast keeps the print readable at collage sizes.
    return ImageEnhance.Contrast(gray).enhance(1.08)


def ink_print(gray: Image.Image) -> Image.Image:
    """Ink-on-paper duotone: deep ink shadows, aged paper highlights."""
    return ImageOps.colorize(gray, black=INK, mid=INK_SOFT, white=PAPER)


def halftone_print(gray: Image.Image, cell: int = 5) -> Image.Image:
    """Coarse newsprint screen: ink dots on aged paper, blended with the ink print."""
    width, height = gray.size
    grid = gray.resize((max(1, width // cell), max(1, height // cell)), Image.BOX)
    dots = Image.new("RGB", (width, height), PAPER_WARM)
    draw = ImageDraw.Draw(dots)
    pixels = grid.load()
    grid_w, grid_h = grid.size
    for gy in range(grid_h):
        for gx in range(grid_w):
            dark = 1 - pixels[gx, gy] / 255.0
            radius = dark * cell * 0.72
            if radius < 0.3:
                continue
            cx = gx * cell + cell / 2
            cy = gy * cell + cell / 2
            draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=INK)
    base = ink_print(gray)
    return Image.blend(base, dots, 0.55)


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


def render(name: str) -> int:
    gray = load_gray(name)
    if gray is None:
        return 0
    hscale = min(1.0, 1200 / max(gray.size))
    halftone_gray = (
        gray
        if hscale == 1.0
        else gray.resize((round(gray.width * hscale), round(gray.height * hscale)), Image.LANCZOS)
    )
    variants = {
        "ink": ink_print(gray),
        "halftone": halftone_print(halftone_gray),
    }
    for variant in VARIANTS:
        path = OUT / f"{name}-{variant}.webp"
        save_webp(variants[variant], path)
        print(f"    {path.name:34s} {path.stat().st_size // 1024:>4} KiB")
    return len(VARIANTS)


def check_manifest() -> int:
    """Validate the expected print set: presence, aspect ratio and budget."""
    problems: list[str] = []
    expected = 0
    largest = 0
    for name in PHOTOS:
        source = SOURCE / f"{name}.webp"
        if not source.exists():
            problems.append(f"missing original: public/images/{name}.webp")
            continue
        with Image.open(source) as photo:
            source_width, source_height = photo.size
        for variant in VARIANTS:
            expected += 1
            path = OUT / f"{name}-{variant}.webp"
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
    expected_names = {f"{name}-{variant}.webp" for name in PHOTOS for variant in VARIANTS}
    if len(actual) != expected:
        extras = sorted(actual - expected_names)
        problems.append(
            f"file count {len(actual)} != expected {expected}"
            + (f" (extras: {', '.join(extras[:6])})" if extras else "")
        )
    print(f"check: {len(PHOTOS)} originals x {len(VARIANTS)} variants = {expected} expected files")
    print(f"check: {len(actual)} files, largest {largest // 1024} KiB, budget {TARGET_BYTES // 1024} KiB")
    if problems:
        print("check: FAILED")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("check: OK — every print exists, keeps the source aspect ratio and fits the budget")
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", nargs="+", metavar="NAME", help="only these originals")
    parser.add_argument("--check", action="store_true", help="validate the print manifest")
    args = parser.parse_args()
    if args.check:
        raise SystemExit(check_manifest())

    names = tuple(args.only) if args.only else PHOTOS
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for name in names:
        print(f"  {name}")
        total += render(name)
    largest = max((path.stat().st_size for path in OUT.glob("*.webp")), default=0)
    print(f"\n✔ {total} print reprints in {OUT.relative_to(ROOT)} (largest {largest // 1024} KiB)")


if __name__ == "__main__":
    main()
