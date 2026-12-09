import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import Hero from '@/components/sections/home/Hero';

type HomePageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: HomePageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale: locale as Locale,
		title: t('title'),
		description: t('description'),
		imageAlt: t('ogAlt'),
	});
}

export default async function HomePage({params}: HomePageProps) {
	const {locale} = await params;
	setRequestLocale(locale);

	return <Hero />;
}
