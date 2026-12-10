import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import manifest from '@/app/manifest';
import {routes, site} from '@/lib/site';
import {locales} from '@/i18n/routing';
import {
	PROJECT_ROOT,
	imageFileDimensions,
	publicFileExists,
	publicFileSize,
	readText,
} from './helpers/media-files';

/**
 * SEO route-handler tests: sitemap, robots and the web app manifest must cover
 * every locale × route pair and point at the production domain. Brand, Open
 * Graph and font files are also checked here because they are referenced by
 * metadata that search engines and social cards read.
 */

describe('sitemap', () => {
	const entries = sitemap();

	it('lists every route in every locale', () => {
		expect(entries).toHaveLength(routes.length * locales.length);
		const expected = locales.flatMap((locale) =>
			routes.map((path) => `${site.url}/${locale}${path}`),
		);
		expect(entries.map((entry) => entry.url)).toEqual(expected);
	});

	it('has unique absolute URLs', () => {
		const urls = entries.map((entry) => entry.url);
		expect(new Set(urls).size).toBe(urls.length);
		for (const url of urls) {
			expect(url.startsWith(`${site.url}/`)).toBe(true);
		}
	});

	it('has language alternates for every URL', () => {
		for (const entry of entries) {
			const languages = entry.alternates?.languages as Record<string, string> | undefined;
			expect(languages, `alternates for ${entry.url}`).toBeTruthy();
			expect(Object.keys(languages ?? {}).sort()).toEqual([...locales].sort());
			for (const locale of locales) {
				expect(languages?.[locale]).toMatch(new RegExp(`${site.url}/${locale}(/|$)`));
			}
		}
	});

	it('marks the home pages as the highest priority monthly pages', () => {
		for (const entry of entries) {
			const isHome =
				entry.url === `${site.url}/ru` ||
				entry.url === `${site.url}/be` ||
				entry.url === `${site.url}/en`;
			expect(entry.changeFrequency).toBe(isHome ? 'monthly' : 'yearly');
			expect(entry.priority).toBe(isHome ? 1 : 0.8);
			expect(entry.lastModified).toBeInstanceOf(Date);
		}
	});
});

describe('robots.txt', () => {
	const result = robots();

	it('allows crawlers and references the sitemap on the production host', () => {
		const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
		expect(rules?.userAgent).toBe('*');
		expect(rules?.allow).toBe('/');
		expect(result.sitemap).toBe(`${site.url}/sitemap.xml`);
		expect(result.host).toBe(site.url);
	});
});

describe('web app manifest', () => {
	const result = manifest();

	it('starts at the default locale and uses the ink theme colour', () => {
		expect(result.start_url).toBe('/ru');
		expect(result.lang).toBe('ru');
		expect(result.display).toBe('standalone');
		expect(result.background_color).toBe('#0a090b');
		expect(result.theme_color).toBe('#0a090b');
		expect(result.name).toContain('Mell');
		expect(result.short_name).toBe('Mell');
	});

	it('references icon files that exist on disk', () => {
		for (const icon of result.icons ?? []) {
			const src = icon.src ?? '';
			expect(publicFileExists(src), `manifest icon ${src}`).toBe(true);
		}
	});
});

describe('Open Graph cards', () => {
	for (const locale of locales) {
		it(`${locale}.png exists at 1200x630`, () => {
			const src = `/og/${locale}.png`;
			expect(publicFileExists(src)).toBe(true);
			expect(publicFileSize(src)).toBeGreaterThan(10_000);
			expect(imageFileDimensions(src)).toEqual({width: 1200, height: 630});
		});
	}
});

describe('brand and font assets', () => {
	it('generated brand files exist with the documented sizes', () => {
		expect(publicFileExists('/icon.png')).toBe(true);
		expect(imageFileDimensions('/icon.png')).toEqual({width: 512, height: 512});
		expect(publicFileExists('/apple-icon.png')).toBe(true);
		expect(imageFileDimensions('/apple-icon.png')).toEqual({width: 180, height: 180});
		expect(publicFileExists('/favicon.svg')).toBe(true);
		expect(readText(join(PROJECT_ROOT, 'public', 'favicon.svg')).startsWith('<svg')).toBe(true);
		expect(publicFileExists('/brand/mell-mark.svg')).toBe(true);
		expect(publicFileExists('/brand/blob-mark.svg')).toBe(true);
		expect(
			readText(join(PROJECT_ROOT, 'public', 'brand', 'blob-mark.svg')).startsWith('<svg'),
		).toBe(true);
	});

	it('preloaded core font subsets are committed WOFF2 files', () => {
		const preloads = [
			'/fonts/oswald-normal-cyrillic-300-700.woff2',
			'/fonts/oswald-normal-latin-300-700.woff2',
			'/fonts/unbounded-normal-cyrillic-300-900.woff2',
			'/fonts/unbounded-normal-latin-300-900.woff2',
			'/fonts/golos-text-normal-cyrillic-400-900.woff2',
			'/fonts/golos-text-normal-latin-400-900.woff2',
		];
		for (const src of preloads) {
			expect(publicFileExists(src), src).toBe(true);
			expect(publicFileSize(src), src).toBeGreaterThan(5_000);
			const header = readFileSync(join(PROJECT_ROOT, 'public', src))
				.subarray(0, 4)
				.toString('ascii');
			expect(header, `${src} should be WOFF2`).toBe('wOF2');
		}
	});
});
