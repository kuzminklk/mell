import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import type {Metadata} from 'next';
import {site} from '@/lib/site';
import {absoluteUrl, languageAlternates, pageMetadata} from '@/lib/seo';
import {locales, type Locale} from '@/i18n/routing';
import {catalogues, stringAt} from './helpers/messages';

/**
 * Metadata tests: every page's `generateMetadata()` is imported and executed for
 * all three locales, with next-intl replaced by a catalogue-backed stub. This
 * catches a wrong namespace, a wrong canonical path, a missing hreflang entry or
 * a locale leaking into another locale — defects that only surface in built HTML
 * otherwise.
 */

vi.mock('next/navigation', () => ({
	notFound: () => {
		throw new Error('notFound');
	},
	usePathname: () => '/',
	useRouter: () => ({}),
}));

vi.mock('@/i18n/navigation', () => {
	const Link = (props: {children?: React.ReactNode}) =>
		React.createElement('a', null, props.children);
	return {
		Link,
		redirect: vi.fn(),
		usePathname: () => '/',
		useRouter: () => ({}),
		getPathname: () => '/',
	};
});

vi.mock('next-intl/server', () => ({
	getTranslations: async (argument: unknown) => {
		const firstName = typeof argument === 'string' ? argument : '';
		const options =
			typeof argument === 'string'
				? {}
				: ((argument ?? {}) as {locale?: string; namespace?: string});
		const namespace = options.namespace ?? firstName;
		const locale = options.locale ?? 'ru';
		const messages = (await import(`../messages/${locale}.json`)).default as unknown;
		let current: unknown = messages;
		for (const segment of namespace.split('.').filter(Boolean)) {
			if (current === null || typeof current !== 'object') {
				throw new Error(`missing namespace "${namespace}" in ${locale}.json`);
			}
			current = (current as Record<string, unknown>)[segment];
		}
		const translate = (key: string): unknown => {
			let value: unknown = current;
			for (const segment of key.split('.')) {
				value = (value as Record<string, unknown>)[segment];
			}
			return value;
		};
		const withRaw = translate as unknown as {
			(key: string): unknown;
			raw: (key: string) => unknown;
		};
		withRaw.raw = (key: string) => translate(key);
		return withRaw;
	},
	setRequestLocale: vi.fn(),
	getMessages: async () => (await import('../messages/ru.json')).default,
	getLocale: async () => 'ru',
}));

type Alternates = {canonical: string; languages: Record<string, string>};
type OpenGraph = {
	url: string;
	title: string;
	description: string;
	images: {url: string; width?: number; height?: number; alt?: string}[];
};
type Twitter = {card: string; title: string; description: string; images: string[]};

const metadataOf = (value: Metadata) => ({
	title: value.title as string,
	description: value.description as string,
	alternates: value.alternates as unknown as Alternates,
	openGraph: value.openGraph as unknown as OpenGraph,
	twitter: value.twitter as unknown as Twitter,
});

/**
 * Route → page module, catalogue namespace and canonical path.
 * `path` is appended to `/{locale}` and `''` is the home page.
 */
const PAGES = [
	{
		route: '/',
		path: '',
		directory: 'home',
		namespace: 'meta',
		load: () => import('@/app/[locale]/page'),
	},
	{
		route: '/play',
		path: '/play',
		directory: 'play',
		namespace: 'play.meta',
		load: () => import('@/app/[locale]/play/page'),
	},
	{
		route: '/menu',
		path: '/menu',
		directory: 'menu',
		namespace: 'menuPage.meta',
		load: () => import('@/app/[locale]/menu/page'),
	},
	{
		route: '/events',
		path: '/events',
		directory: 'events',
		namespace: 'eventsPage.meta',
		load: () => import('@/app/[locale]/events/page'),
	},
	{
		route: '/gallery',
		path: '/gallery',
		directory: 'gallery',
		namespace: 'galleryPage.meta',
		load: () => import('@/app/[locale]/gallery/page'),
	},
	{
		route: '/visit',
		path: '/visit',
		directory: 'visit',
		namespace: 'visitPage.meta',
		load: () => import('@/app/[locale]/visit/page'),
	},
] as const;

async function generatePageMetadata(load: (typeof PAGES)[number]['load'], locale: string) {
	const pageModule = await load();
	const generateMetadata = pageModule.generateMetadata as (props: {
		params: Promise<{locale: string}>;
	}) => Promise<Metadata>;
	return generateMetadata({params: Promise.resolve({locale})});
}

const CYRILLIC = /[\u0400-\u04FF]/;

describe('page metadata generation', () => {
	for (const page of PAGES) {
		for (const locale of locales) {
			it(`${page.route} (${locale}) has canonical, hreflang and Open Graph metadata`, async () => {
				const metadata = await generatePageMetadata(page.load, locale);
				const expectedTitle = stringAt(catalogues[locale], `${page.namespace}.title`);
				const expectedDescription = stringAt(
					catalogues[locale],
					`${page.namespace}.description`,
				);
				const canonical = `${site.url}/${locale}${page.path}`;
				const ogImage = `${site.url}/og/${locale}.png`;

				const {title, description, alternates, openGraph, twitter} = metadataOf(metadata);

				expect(title, 'localized title').toBe(expectedTitle);
				expect(description, 'localized description').toBe(expectedDescription);
				expect(title.trim().length).toBeGreaterThan(15);
				expect(title.length).toBeLessThanOrEqual(120);
				expect(description.trim().length).toBeGreaterThanOrEqual(60);
				expect(description.length).toBeLessThanOrEqual(320);

				expect(alternates.canonical, 'canonical URL').toBe(canonical);
				expect(Object.keys(alternates.languages).sort()).toEqual([...locales].sort());
				for (const alternateLocale of locales) {
					expect(alternates.languages[alternateLocale]).toBe(
						`${site.url}/${alternateLocale}${page.path}`,
					);
				}

				expect(openGraph.url, 'og:url').toBe(canonical);
				expect(openGraph.title, 'og:title').toBe(expectedTitle);
				expect(openGraph.description, 'og:description').toBe(expectedDescription);
				expect(openGraph.images).toHaveLength(1);
				expect(openGraph.images[0]).toMatchObject({
					url: ogImage,
					width: 1200,
					height: 630,
				});
				expect(openGraph.images[0].alt?.trim().length).toBeGreaterThan(0);

				expect(twitter.card, 'twitter:card').toBe('summary_large_image');
				expect(twitter.title).toBe(expectedTitle);
				expect(twitter.images).toContain(ogImage);
			});
		}
	}

	it('serves different canonical URLs for every route and locale', async () => {
		const canonicals = new Set<string>();
		for (const page of PAGES) {
			for (const locale of locales) {
				const metadata = await generatePageMetadata(page.load, locale);
				canonicals.add(metadataOf(metadata).alternates.canonical);
			}
		}
		expect(canonicals.size).toBe(PAGES.length * locales.length);
	});

	it('keeps every page title and description unique inside a locale', async () => {
		for (const locale of locales) {
			const titles = new Set<string>();
			const descriptions = new Set<string>();
			for (const page of PAGES) {
				const metadata = await generatePageMetadata(page.load, locale);
				const {title, description} = metadataOf(metadata);
				titles.add(title);
				descriptions.add(description);
			}
			expect(titles.size, `${locale}: duplicate page titles`).toBe(PAGES.length);
			expect(descriptions.size, `${locale}: duplicate page descriptions`).toBe(PAGES.length);
		}
	});
});

describe('localized metadata', () => {
	it('serves a different title and description for ru, be and en', async () => {
		for (const page of PAGES) {
			const titles = new Map<Locale, string>();
			const descriptions = new Map<Locale, string>();
			for (const locale of locales) {
				const metadata = await generatePageMetadata(page.load, locale);
				const {title, description} = metadataOf(metadata);
				titles.set(locale, title);
				descriptions.set(locale, description);
			}
			expect(
				new Set(titles.values()).size,
				`${page.route}: identical titles across locales`,
			).toBe(locales.length);
			expect(
				new Set(descriptions.values()).size,
				`${page.route}: identical descriptions across locales`,
			).toBe(locales.length);
		}
	});

	it('serves English metadata without Cyrillic characters', async () => {
		for (const page of PAGES) {
			const metadata = await generatePageMetadata(page.load, 'en');
			const {title, description} = metadataOf(metadata);
			expect(CYRILLIC.test(title), `en ${page.route} title: ${title}`).toBe(false);
			expect(CYRILLIC.test(description), `en ${page.route} description: ${description}`).toBe(
				false,
			);
		}
	});

	it('serves Belarusian metadata that differs from Russian', async () => {
		for (const page of PAGES) {
			const ruMetadata = metadataOf(await generatePageMetadata(page.load, 'ru'));
			const beMetadata = metadataOf(await generatePageMetadata(page.load, 'be'));
			expect(beMetadata.title, `${page.route}: be title equals ru`).not.toBe(
				ruMetadata.title,
			);
			expect(beMetadata.description, `${page.route}: be description equals ru`).not.toBe(
				ruMetadata.description,
			);
			expect(
				CYRILLIC.test(beMetadata.title),
				`${page.route}: be title should be Cyrillic`,
			).toBe(true);
		}
	});
});

describe('locale layout metadata', () => {
	const loadLayout = () => import('@/app/[locale]/layout');

	for (const locale of locales) {
		it(`layout (${locale}) exposes the default title, description and icons`, async () => {
			const {generateMetadata: generateLayoutMetadata} = await loadLayout();
			const metadata = await generateLayoutMetadata({
				params: Promise.resolve({locale}),
			});

			expect(metadata.metadataBase?.toString()).toBe(`${site.url}/`);
			expect(metadata.description).toBe(stringAt(catalogues[locale], 'meta.description'));
			expect(metadata.keywords).toBe(stringAt(catalogues[locale], 'meta.keywords'));
			expect(metadata.applicationName).toBe(stringAt(catalogues[locale], 'meta.siteName'));

			const title = metadata.title as {default: string; template: string};
			expect(title.default).toBe(stringAt(catalogues[locale], 'meta.title'));
			expect(title.template).toBe(`%s — ${stringAt(catalogues[locale], 'meta.siteName')}`);

			const icons = metadata.icons as unknown as {
				icon: {url: string}[];
				apple: {url: string}[];
			};
			expect(icons.icon.map((icon) => icon.url)).toContain('/favicon.svg');
			expect(icons.apple.map((icon) => icon.url)).toContain('/apple-icon.png');

			const openGraph = metadata.openGraph as unknown as OpenGraph;
			expect(openGraph.url).toBe(`${site.url}/${locale}`);
			expect(openGraph.images[0].url).toBe(`${site.url}/og/${locale}.png`);
		});
	}

	it('returns no metadata for an unsupported locale', async () => {
		const {generateMetadata: generateLayoutMetadata} = await loadLayout();
		const metadata = await generateLayoutMetadata({
			params: Promise.resolve({locale: 'de'}),
		});
		expect(metadata).toEqual({});
	});
});

describe('SEO helpers', () => {
	it('builds absolute URLs without a double slash', () => {
		expect(absoluteUrl('ru')).toBe(`${site.url}/ru`);
		expect(absoluteUrl('be', '/play')).toBe(`${site.url}/be/play`);
		expect(absoluteUrl('en', '/gallery')).not.toContain('//gallery');
	});

	it('builds hreflang alternates for every locale', () => {
		const alternates = languageAlternates('/visit');
		expect(Object.keys(alternates).sort()).toEqual([...locales].sort());
		expect(alternates.ru).toBe(`${site.url}/ru/visit`);
		expect(alternates.be).toBe(`${site.url}/be/visit`);
		expect(alternates.en).toBe(`${site.url}/en/visit`);
	});

	it('exposes the production domain when no deployment environment is set', () => {
		expect(site.url).toMatch(/^https:\/\//);
		expect(site.url.endsWith('/')).toBe(false);
		if (!process.env.NEXT_PUBLIC_SITE_URL) {
			expect(site.url).toBe('https://mell-lounge.vercel.app');
		}
	});

	it('pageMetadata keeps custom titles, descriptions and image alt text', () => {
		const metadata = pageMetadata({
			locale: 'be',
			path: '/menu',
			title: 'Test title',
			description: 'Test description',
			imageAlt: 'Test alt',
		});
		const {title, description, alternates, openGraph} = metadataOf(metadata);
		expect(title).toBe('Test title');
		expect(description).toBe('Test description');
		expect(alternates.canonical).toBe(`${site.url}/be/menu`);
		expect(openGraph.images[0].alt).toBe('Test alt');
	});
});
