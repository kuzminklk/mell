import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import Ticker from '@/components/ui/Ticker';
import Hero from '@/components/sections/home/Hero';
import Manifesto from '@/components/sections/home/Manifesto';
import Experiences from '@/components/sections/home/Experiences';
import BookingSteps from '@/components/sections/home/BookingSteps';
import MenuTeaser from '@/components/sections/home/MenuTeaser';
import GalleryStrip from '@/components/sections/home/GalleryStrip';
import EventsTeaser from '@/components/sections/home/EventsTeaser';
import VisitBlock from '@/components/sections/home/VisitBlock';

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
	const shared = await getTranslations({locale, namespace: 'poster.shared'});
	const menu = await getTranslations({locale, namespace: 'home.menuTeaser'});
	const ticker = shared.raw('ticker') as string[];
	const menuTicker = menu.raw('tags') as string[];

	return (
		<>
			<Hero />
			<Ticker items={ticker} tone="ink" size="lg" />
			<Manifesto />
			<Ticker items={menuTicker} tone="ink" />
			<Experiences />
			<BookingSteps />
			<MenuTeaser />
			<GalleryStrip />
			<EventsTeaser />
			<VisitBlock />
		</>
	);
}
