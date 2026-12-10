import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {PAGE} from '@/content/media';
import PageHero from '@/components/layout/PageHero';
import VisitInfo from '@/components/sections/visit/VisitInfo';
import VisitMap from '@/components/sections/visit/VisitMap';
import VisitBooking from '@/components/sections/visit/VisitBooking';
import styles from './page.module.css';

type PageProps = {
	params: Promise<{locale: string}>;
};

type GalleryItem = {alt: string; caption: string};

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
	const t = await getTranslations('visitPage');
	const common = await getTranslations('common');
	const nav = await getTranslations('nav');
	const galleryPage = await getTranslations('galleryPage');
	const items = galleryPage.raw('items') as GalleryItem[];
	const heroPhoto = items[3];

	return (
		<>
			<PageHero
				kicker={t('hero.kicker')}
				title={t('hero.title')}
				lead={t('hero.lead')}
				image={PAGE.visitEntrance}
				imageAlt={heroPhoto.alt}
				caption={heroPhoto.caption}
				aside={
					<nav className={styles.jump} aria-label={nav('label')}>
						<a href="#info" className={`tag ${styles.jumpLink}`}>
							{common('addressLabel')}
						</a>
						<a href="#map" className={`tag ${styles.jumpLink}`}>
							{t('map.title')}
						</a>
						<a href="#book" className={`tag ${styles.jumpLink}`}>
							{t('cta')}
						</a>
					</nav>
				}
			/>
			<VisitInfo />
			<VisitMap />
			<VisitBooking />
		</>
	);
}
