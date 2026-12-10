import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import EventsHero from '@/components/sections/events/EventsHero';
import EventsFormats from '@/components/sections/events/EventsFormats';
import EventsHow from '@/components/sections/events/EventsHow';

type PageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'eventsPage.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/events',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function EventsPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);

	return (
		<>
			<EventsHero />
			<EventsFormats />
			<EventsHow />
		</>
	);
}
