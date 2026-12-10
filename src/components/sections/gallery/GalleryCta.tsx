import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import styles from './GalleryCta.module.css';

/** Closing Instagram call-to-action on a cream paper band, with the photo credit. */
export default async function GalleryCta() {
	const t = await getTranslations('galleryPage');
	const common = await getTranslations('common');
	const footer = await getTranslations('footer');
	const a11y = await getTranslations('a11y');

	return (
		<section
			className={`section section--tight surface-paper ${styles.section}`}
			aria-labelledby="gallery-cta-title"
		>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('hero.kicker')}</p>
					<h2 id="gallery-cta-title" className={styles.title}>
						{t('note')}
					</h2>
				</div>

				<div className={styles.actions}>
					<a
						href={site.instagram}
						target="_blank"
						rel="noreferrer"
						className="btn btn--primary"
					>
						{t('cta')}
						<ArrowIcon />
						<span className="sr-only"> ({a11y('external')})</span>
					</a>
					<a
						href={site.instagram}
						target="_blank"
						rel="noreferrer"
						className={`mono ${styles.handle}`}
					>
						{site.instagramHandle}
					</a>
					<p className={`hand ${styles.credit}`}>{footer('photoCredits')}</p>
					<p className={`mono ${styles.city}`}>{common('city')} · MELL lounge bar</p>
				</div>
			</div>
			<Starburst className={styles.star} size={64} />
		</section>
	);
}
