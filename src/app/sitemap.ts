import type {MetadataRoute} from 'next';
import {locales} from '@/i18n/routing';
import {site} from '@/lib/site';
import {routes} from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
	const now = new Date();

	return locales.flatMap((locale) =>
		routes.map((path) => ({
			url: `${site.url}/${locale}${path}`,
			lastModified: now,
			changeFrequency: path === '' ? ('monthly' as const) : ('yearly' as const),
			priority: path === '' ? 1 : 0.8,
			alternates: {
				languages: Object.fromEntries(
					locales.map((item) => [item, `${site.url}/${item}${path}`]),
				),
			},
		})),
	);
}
