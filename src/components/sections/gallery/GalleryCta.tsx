import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import {DoodleArrow} from '@/components/brand/Doodles';
import styles from './GalleryCta.module.css';

/** Closing red band: Instagram print CTA and the photo credit. */
export default async function GalleryCta() {
	const t = await getTranslations('galleryPage');
	const poster = await getTranslations('poster.gallery');
	const shared = await getTranslations('poster.shared');
	const footer = await getTranslations('footer');
	const common = await getTranslations('common');

	const experienceStickers = shared.raw('experienceStickers') as string[];

	return (
		<section className={`band band--red ${styles.section}`} aria-labelledby="gallery-cta-title">
			<div className={`band__inner ${styles.inner}`}>
				<p className="label">{poster('eyebrow')}</p>
				<h2
					id="gallery-cta-title"
					className={`poster-title poster-title--lg ${styles.title}`}
				>
					{t('note')}
				</h2>

				<div className={styles.actions}>
					<CtaBar href={site.instagram} tone="paper" className={styles.cta}>
						{t('cta')}
					</CtaBar>
					<p className={`fact ${styles.handle}`}>{site.instagramHandle}</p>
					<p className={`smallprint ${styles.credit}`}>{footer('photoCredits')}</p>
					<p className={`smallprint ${styles.city}`}>
						{common('city')} · MELL lounge bar
					</p>
				</div>

				<p className={`annotation ${styles.note}`}>
					{poster('note')}
					<DoodleArrow variant="curve" className={styles.arrow} size={120} />
				</p>

				<Sticker tone="cream" tilt="left" size="lg" className={styles.sticker}>
					{experienceStickers[3]}
				</Sticker>
				<Starburst variant="spiked" outline className={styles.star} size={220} />
			</div>
		</section>
	);
}
