import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {PAGE} from '@/content/media';
import PageHero from '@/components/layout/PageHero';

type PageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'gallery.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/gallery',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function GalleryPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations('gallery');

	return (
		<PageHero
			kicker={t('hero.kicker')}
			title={t('hero.title')}
			lead={t('hero.lead')}
			image={PAGE.playPs5}
			imageAlt={t('hero.title')}
			caption={t('hero.caption')}
		/>
	);
}
