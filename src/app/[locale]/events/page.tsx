import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {GALLERY} from '@/content/media';
import PageHero from '@/components/layout/PageHero';
import EventsFormats from '@/components/sections/events/EventsFormats';
import EventsHow from '@/components/sections/events/EventsHow';
import styles from './page.module.css';

type PageProps = {
	params: Promise<{locale: string}>;
};

type GalleryItem = {alt: string; caption: string};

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
	const t = await getTranslations('eventsPage');
	const nav = await getTranslations('nav');
	const galleryPage = await getTranslations('galleryPage');
	const items = galleryPage.raw('items') as GalleryItem[];
	const heroPhoto = items[11];

	return (
		<>
			<PageHero
				kicker={t('hero.kicker')}
				title={t('hero.title')}
				lead={t('hero.lead')}
				image={GALLERY[11]}
				imageAlt={heroPhoto.alt}
				caption={heroPhoto.caption}
				aside={
					<nav className={styles.jump} aria-label={nav('label')}>
						<a href="#formats" className={`tag ${styles.jumpLink}`}>
							{t('formats.kicker')}
						</a>
						<a href="#how" className={`tag ${styles.jumpLink}`}>
							{t('how.kicker')}
						</a>
					</nav>
				}
			/>
			<EventsFormats />
			<EventsHow />
		</>
	);
}
