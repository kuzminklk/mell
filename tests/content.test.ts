import {describe, expect, it} from 'vitest';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {GALLERY, HERO, PAGE} from '@/content/media';
import {HERO_IMAGE, HOME_GALLERY, ROUTES} from '@/content/pages';
import {games, hours} from '@/content/venue';
import {routes, site} from '@/lib/site';
import {catalogues, locales, arrayAt, stringAt} from './helpers/messages';
import {
	PROJECT_ROOT,
	imageFileDimensions,
	publicFileExists,
	publicFileSize,
} from './helpers/media-files';

/**
 * Content integrity tests: assets referenced by the site exist in the manifest,
 * catalogue arrays line up with the localized data files, and venue constants
 * stay valid. These tests guard the boundary between content and code.
 */

/** Every local photograph declared in `src/content/media.ts`, with its name. */
const MEDIA = [
	...Object.entries(HERO).map(([name, asset]) => ({name: `HERO.${name}`, asset})),
	...Object.entries(PAGE).map(([name, asset]) => ({name: `PAGE.${name}`, asset})),
	...GALLERY.map((asset, index) => ({name: `GALLERY[${index}]`, asset})),
];

describe('media manifest', () => {
	it('every asset is a local webp under /images', () => {
		for (const {asset} of MEDIA) {
			expect(asset.src.startsWith('/images/')).toBe(true);
			expect(asset.src.endsWith('.webp')).toBe(true);
			expect(asset.width).toBeGreaterThan(0);
			expect(asset.height).toBeGreaterThan(0);
		}
	});

	it('every referenced photograph exists on disk as a real WebP', () => {
		const missing = MEDIA.filter(({asset}) => !publicFileExists(asset.src)).map(
			({asset}) => asset.src,
		);
		expect(missing).toEqual([]);

		for (const {name, asset} of MEDIA) {
			const file = join(PROJECT_ROOT, 'public', asset.src);
			expect(existsSync(file), `${name} (${asset.src}) should exist`).toBe(true);
			expect(
				publicFileSize(asset.src),
				`${name} should not be an empty file`,
			).toBeGreaterThan(1024);
		}
	});

	it('declared intrinsic dimensions match the committed files', () => {
		const mismatches: string[] = [];
		for (const {name, asset} of MEDIA) {
			let actual: {width: number; height: number};
			try {
				actual = imageFileDimensions(asset.src);
			} catch (error) {
				mismatches.push(`${name} (${asset.src}): unreadable (${String(error)})`);
				continue;
			}
			if (actual.width !== asset.width || actual.height !== asset.height) {
				mismatches.push(
					`${name} (${asset.src}): manifest ${asset.width}x${asset.height} but file is ${actual.width}x${actual.height}`,
				);
			}
		}
		expect(mismatches).toEqual([]);
	});

	it('the home hero image constant matches the room photograph', () => {
		expect(HERO_IMAGE).toBe(HERO.room.src);
		expect(publicFileExists(HERO_IMAGE)).toBe(true);
	});

	it('the home gallery strip is the start of the shared gallery', () => {
		expect(HOME_GALLERY).toEqual(GALLERY.slice(0, 6));
	});
});

describe('gallery catalogue alignment', () => {
	it('gallery has a caption item for every photograph in every locale', () => {
		for (const locale of locales) {
			const items = arrayAt(catalogues[locale], 'galleryPage.items');
			expect(items, `${locale}: galleryPage.items length`).toHaveLength(GALLERY.length);
		}
	});

	it('every gallery item has a non-empty localized alt and caption', () => {
		for (const locale of locales) {
			const items = arrayAt(catalogues[locale], 'galleryPage.items') as {
				alt?: unknown;
				caption?: unknown;
			}[];
			for (const [index, item] of items.entries()) {
				expect(typeof item.alt, `${locale} item ${index} alt`).toBe('string');
				expect(
					(item.alt as string).trim().length,
					`${locale} item ${index} alt`,
				).toBeGreaterThan(3);
				expect(typeof item.caption, `${locale} item ${index} caption`).toBe('string');
				expect(
					(item.caption as string).trim().length,
					`${locale} item ${index} caption`,
				).toBeGreaterThan(0);
			}
		}
	});

	it('gallery alt texts are unique within a locale', () => {
		for (const locale of locales) {
			const items = arrayAt(catalogues[locale], 'galleryPage.items') as {alt: string}[];
			const alts = items.map((item) => item.alt.trim().toLowerCase());
			expect(new Set(alts).size, `${locale}: duplicate gallery alt text`).toBe(alts.length);
		}
	});
});

describe('routes', () => {
	it('site route list and static route list agree', () => {
		expect(routes).toEqual(ROUTES);
	});

	it('the route list has exactly the six public routes and no duplicates', () => {
		expect(ROUTES).toHaveLength(6);
		expect(new Set(ROUTES).size).toBe(ROUTES.length);
		expect(ROUTES[0]).toBe('');
	});

	it('navigation targets exist in the route list', () => {
		for (const href of ['/play', '/menu', '/events', '/gallery', '/visit']) {
			expect(ROUTES).toContain(href);
		}
	});

	it('every route on disk is listed and every listed route exists on disk', () => {
		const appDir = join(PROJECT_ROOT, 'src', 'app');
		expect(existsSync(join(appDir, '[locale]', 'page.tsx'))).toBe(true);

		const onDisk = readdirSync(join(appDir, '[locale]'), {withFileTypes: true})
			.filter(
				(entry) =>
					entry.isDirectory() &&
					// Dynamic segments such as the catch-all `[...rest]` 404 handler
					// are not public routes and are not listed in `routes`.
					!entry.name.startsWith('[') &&
					existsSync(join(appDir, '[locale]', entry.name, 'page.tsx')),
			)
			.map((entry) => `/${entry.name}`)
			.sort();

		const declared = ROUTES.filter((route) => route !== '')
			.map((route) => route as string)
			.sort();
		expect(onDisk).toEqual(declared);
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

	it('the tel: link carries the same digits as the displayed phone', () => {
		const digits = (value: string) => value.replace(/\D/g, '');
		expect(site.phoneHref).toBe(`tel:+${digits(site.phone)}`);
	});

	it('map links embed the published coordinates', () => {
		expect(site.maps.google).toContain(`${site.geo.lat},${site.geo.lon}`);
		expect(site.maps.yandex).toContain(`${site.geo.lon},${site.geo.lat}`);
		expect(site.maps.osm).toContain(site.geo.lat.toFixed(6));
		expect(site.maps.osm).toContain(site.geo.lon.toFixed(6));
	});

	it('the Instagram handle matches the Instagram URL', () => {
		expect(site.instagram.endsWith(`/${site.instagramHandle.replace(/^@/, '')}`)).toBe(true);
	});

	it('opening hours cover seven days with valid times', () => {
		expect(hours).toHaveLength(7);
		const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
		for (const [index, day] of hours.entries()) {
			if (day.closed) {
				expect(day.open, `day ${index}: closed days have no opening time`).toBe('');
				expect(day.close, `day ${index}: closed days have no closing time`).toBe('');
				continue;
			}
			expect(day.open, `day ${index} open`).toMatch(timePattern);
			expect(day.close, `day ${index} close`).toMatch(timePattern);
			expect(day.close, `day ${index} must not open and close at once`).not.toBe(day.open);
		}
		expect(
			hours.some((day) => !day.closed),
			'venue must open at least one day',
		).toBe(true);
	});

	it('the games facts describe the venue offer', () => {
		expect(games.billiards.tables).toBeGreaterThan(0);
		expect(games.billiards.formats).toEqual(expect.arrayContaining(['russian', 'american']));
		expect(games.playstation.console).toContain('PlayStation 5');
		expect(games.tableFootball).toBe(true);
	});

	it('no locale invents a different phone number', () => {
		const expectedDigits = site.phone.replace(/\D/g, '');
		for (const locale of locales) {
			const serialized = JSON.stringify(catalogues[locale]);
			for (const match of serialized.match(/\+\d[\d\s()-]{7,}\d/g) ?? []) {
				expect(
					match.replace(/\D/g, ''),
					`${locale}: unexpected phone-like value ${match}`,
				).toBe(expectedDigits);
			}
		}
	});

	it('locale catalogues are loadable JSON objects', () => {
		for (const locale of locales) {
			const raw = readFileSync(join(PROJECT_ROOT, 'messages', `${locale}.json`), 'utf8');
			expect(() => JSON.parse(raw)).not.toThrow();
			expect(typeof catalogues[locale]).toBe('object');
			expect(stringAt(catalogues[locale], 'meta.title').length).toBeGreaterThan(10);
		}
	});
});
