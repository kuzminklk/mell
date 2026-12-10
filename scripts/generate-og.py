#!/usr/bin/env python3
"""Regenerate only the per-locale Open Graph cards (public/og/{ru,be,en}.png).

Thin alias for `python3 scripts/generate-brand-assets.py --og-only` so the OG
pipeline has an obvious entry point; the rendering code and the brand icon
pipeline live in generate-brand-assets.py.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

SCRIPT = Path(__file__).with_name("generate-brand-assets.py")

if __name__ == "__main__":
    raise SystemExit(subprocess.call([sys.executable, str(SCRIPT), "--og-only"]))
