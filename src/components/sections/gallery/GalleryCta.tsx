import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import styles from './GalleryCta.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Closing paper band: one Instagram CTA as the page's single oxblood accent. */
export default async function GalleryCta() {
	const t = await getTranslations('galleryPage');
	const poster = await getTranslations('poster.gallery');
	const footer = await getTranslations('footer');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');

	return (
		<section
			className={`band band--paper band--calm ${styles.section}`}
			aria-labelledby="gallery-cta-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{labelText(poster('note'))}</p>
					<h2 id="gallery-cta-title" className={`poster-title ${styles.title}`}>
						{t('note')}
					</h2>
					<p className={`typewriter ${styles.credit}`}>
						{footer('photoCredits')} · {common('city')} · MELL lounge bar
					</p>
				</div>

				<div className={styles.action}>
					<CtaBar href={site.instagram} tone="red" className={styles.cta}>
						{t('cta')}
					</CtaBar>
					<a
						href={site.instagram}
						target="_blank"
						rel="noreferrer"
						className={`fact ${styles.handle}`}
					>
						{site.instagramHandle}
						<span className="sr-only"> ({a11y('external')})</span>
					</a>
				</div>
			</div>
		</section>
	);
}
