import {notFound} from 'next/navigation';

/**
 * Catch-all for unmatched URLs under a locale. Calling `notFound()` from a
 * route inside `[locale]` reaches the segment's localized `not-found.tsx`, so
 * unknown paths render the site shell (header, footer, `<html lang>`) instead
 * of Next's stock English 404.
 */
export default function CatchAllPage() {
	notFound();
}
