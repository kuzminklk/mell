/** Route metadata and media manifests shared by all locales. */

import {GALLERY} from './media';

export const HERO_IMAGE = '/images/hero-room.webp';

export type RoutePath = '' | '/play' | '/menu' | '/events' | '/gallery' | '/visit';

export const ROUTES: readonly RoutePath[] = ['', '/play', '/menu', '/events', '/gallery', '/visit'];

/** Home page shows the first six photographs of the shared gallery. */
export const HOME_GALLERY = GALLERY.slice(0, 6);
