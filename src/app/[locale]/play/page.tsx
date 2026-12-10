import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {PAGE} from '@/content/media';
import PageHero from '@/components/layout/PageHero';
import PlayBilliards from '@/components/sections/play/PlayBilliards';
import PlayPs5 from '@/components/sections/play/PlayPs5';
import PlayFootball from '@/components/sections/play/PlayFootball';
import PlayBooking from '@/components/sections/play/PlayBooking';
import styles from './page.module.css';

type PageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'play.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/play',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function PlayPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations('play');
	const nav = await getTranslations('nav');

	const jumpLinks = [
		{href: '#billiards', num: t('billiards.num'), label: t('billiards.kicker')},
		{href: '#ps5', num: t('ps5.num'), label: t('ps5.kicker')},
		{href: '#football', num: t('football.num'), label: t('football.kicker')},
		{href: '#booking', num: '', label: t('booking.kicker')},
	];

	return (
		<>
			<PageHero
				kicker={t('hero.kicker')}
				title={t('hero.title')}
				lead={t('hero.lead')}
				image={PAGE.playBilliard}
				imageAlt={t('hero.caption')}
				caption={t('hero.caption')}
				aside={
					<nav className={styles.jump} aria-label={nav('label')}>
						{jumpLinks.map((link) => (
							<a
								key={link.href}
								href={link.href}
								className={`tag ${styles.jumpLink}`}
							>
								{link.num ? (
									<span className={styles.jumpNum} aria-hidden="true">
										{link.num}
									</span>
								) : null}
								{link.label}
							</a>
						))}
					</nav>
				}
			/>
			<PlayBilliards />
			<PlayPs5 />
			<PlayFootball />
			<PlayBooking />
		</>
	);
}
