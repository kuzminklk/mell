# 0004 — Locally committed Instagram photography, never hotlinked

Status: accepted
Date: 2026-12-10

## Context

Mell's only photo library lives on its Instagram account `@cafe_mell_loungebar`: the room, red and green cloth tables, the bar, kitchen plates, PlayStation, hookah and guests' evenings. The site needs that photography at high visual quality and fast load times, with no backend, no image service and no third-party requests. Instagram CDN URLs are signed, expire, are blocked in some networks and would send visitor data to Meta — they cannot be a production image source.

## Decision

Download the venue's own photographs once, curate them, and commit optimized local WebP renditions in `public/images` through `scripts/fetch-and-optimize-images.py`. For the v2 poster layout, `scripts/generate-duotone.py` derived red/cream/halftone print reprints from those same committed originals into `public/images/duotone/` (20 bases × 3 variants; kept for compatibility). Since v3 "Paper & Ink", `scripts/generate-print.py` derives the monochrome print set — `public/images/print/<base>-ink.webp` and `<base>-halftone.webp` for all 24 originals (48 files, ≤120 KiB each). Both pipelines are generated derivatives: they inherit the base post/date/crop credits, add no new photography or licensing surface, and the committed originals stay untouched. The v3 print set is the one the current layout uses. The source cache (`.cache/`) stays git-ignored; only final WebP files are committed. Every asset is registered with its intrinsic width and height in `src/content/media.ts` so `next/image` can prevent layout shift. Photos are rendered through the shared `Photo` component (`src/components/ui/Photo.tsx`) with localized alt text from the message catalogues; the component applies the collage presentation (optional frame, tilt, tone treatment, handwritten caption and grain) in CSS, the committed files themselves are only optimized and cropped. Each used photo is listed with its post reference, date, edits and usage note in [docs/design/image-credits.md](../design/image-credits.md). No stock photos, no AI-generated imagery and no Instagram hotlinks.

**Final set (2026-12-10):** 24 locally committed WebP derivatives were generated from 15 credited source frames across 13 Instagram posts — nine 2026 frames and six 2022 archive frames. The old diagonal account watermark was cropped out of the archive photos that carried it. Third-party game key art, promo graphics with baked Cyrillic/English text, social-video thumbnails and photos of identifiable minors were excluded. The credits table is the source of truth for the per-file source post, date, crop and usage.

## Consequences

- Fast, deterministic image loading: same-origin files, pre-computed dimensions, no third-party requests or cookie prompts.
- The repository grows by a few megabytes; the generation script documents how to rebuild and re-crop the set.
- Curation is a real editorial task — the first selection may be replaced by the owner's preferred set without touching components (only `src/content/media.ts` and the credits file change). The six 2022 archive frames are the first to replace when current photography arrives.
- Image rights stay with the venue; publishing is a courtesy of the owner's own public account and is documented rather than implied.
- If the venue wants new photos, the workflow is: add to the local source cache → run the script → update the manifest → update credits.

## Alternatives considered

- Hotlinking Instagram CDN URLs — expired signatures, unreliable availability, privacy leak, no width/height control. Rejected.
- A hosted image service (Cloudinary, Vercel Image Optimization with external sources) — another dependency and external request; unnecessary for a static site.
- Stock billiard photography — would misrepresent the actual room and contradict the "real venue" direction.
- Instagram embeds — third-party scripts, cookies and tracking; rejected for privacy and performance.
