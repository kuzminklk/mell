import {describe, expect, it} from 'vitest';
import {GALLERY, HERO, PAGE} from '@/content/media';
import {ROUTES} from '@/content/pages';
import {routes, site} from '@/lib/site';
import ru from '../messages/ru.json';

/**
 * Content integrity tests: assets referenced by the site exist in the manifest,
 * catalogue arrays line up with the localized data files, and venue constants
 * stay valid. These tests guard the boundary between content and code.
 */

describe('media manifest', () => {
	it('every asset is a local webp under /images', () => {
		const all = [HERO.room, HERO.billiard, HERO.controller, HERO.barista, ...Object.values(PAGE), ...GALLERY];
		for (const asset of all) {
			expect(asset.src.startsWith('/images/')).toBe(true);
			expect(asset.src.endsWith('.webp')).toBe(true);
			expect(asset.width).toBeGreaterThan(0);
			expect(asset.height).toBeGreaterThan(0);
		}
	});

	it('gallery has a caption item for every photograph', () => {
		expect(ru.galleryPage.items).toHaveLength(GALLERY.length);
	});
});

describe('routes', () => {
	it('site route list and sitemap list agree', () => {
		expect(routes).toEqual(ROUTES);
	});

	it('navigation targets exist in the route list', () => {
		for (const href of ['/play', '/menu', '/events', '/gallery', '/visit']) {
			expect(ROUTES).toContain(href);
		}
	});
});

describe('venue constants', () => {
	it('phone and coordinates are plausible', () => {
		expect(site.phone).toMatch(/^\+\d{3} \d{2} \d{3} \d{2} \d{2}$/);
		expect(site.geo.lat).toBeGreaterThan(53);
		expect(site.geo.lat).toBeLessThan(54);
		expect(site.geo.lon).toBeGreaterThan(24);
		expect(site.geo.lon).toBeLessThan(25);
	});
});
