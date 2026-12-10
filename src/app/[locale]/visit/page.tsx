import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import VisitHero from '@/components/sections/visit/VisitHero';
import VisitHours from '@/components/sections/visit/VisitHours';
import VisitMap from '@/components/sections/visit/VisitMap';
import VisitCta from '@/components/sections/visit/VisitCta';

type PageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'visitPage.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/visit',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function VisitPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);

	return (
		<>
			<VisitHero />
			<VisitHours />
			<VisitMap />
			<VisitCta />
		</>
	);
}
