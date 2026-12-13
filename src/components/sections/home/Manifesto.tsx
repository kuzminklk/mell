import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import CropMarks from '@/components/ui/CropMarks';
import Starburst from '@/components/brand/Starburst';
import Stamp from '@/components/brand/Stamp';
import {stripPrintColon} from './labels';
import styles from './Manifesto.module.css';

/**
 * Ink intro band: one big statement and a single cut-out collage of two
 * monochrome prints, one rough star, a small stamp and generous whitespace.
 */
export default async function Manifesto() {
	const t = await getTranslations('home.manifesto');
	const poster = await getTranslations('poster.home');
	const shared = await getTranslations('poster.shared');
	const footer = await getTranslations('poster.footer');
	const hours = await getTranslations('poster.hours');
	const gallery = await getTranslations('galleryPage');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const items = gallery.raw('items') as {alt: string; caption: string}[];

	return (
		<section className={`band band--ink ${styles.band}`} aria-labelledby="manifesto-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.grid}>
					<div className={styles.copy}>
						<p className={`label ${styles.label}`}>
							{stripPrintColon(sectionLabels[0])}
						</p>
						<h2 id="manifesto-title" className={`poster-title ${styles.statement}`}>
							{footer('closingKicker')}
						</h2>
						<p className={styles.lead}>{t('lead')}</p>
						<p className={`typewriter ${styles.note}`}>{shared('notes.0')}</p>
						<Stamp size="sm" className={styles.stamp}>
							{hours('lateNote')}
						</Stamp>
					</div>

					<CropMarks tone="paper" className={styles.collage}>
						<figure className={`cutout cutout--taped ${styles.photoPrimary}`}>
							<Photo
								image={GALLERY[0]}
								alt={items[0].alt}
								sizes="(max-width: 900px) 82vw, 30vw"
								treatment="ink"
							/>
							<figcaption className="cutout__caption">{items[0].caption}</figcaption>
						</figure>

						<figure className={`cutout cutout--flat ${styles.photoSecondary}`}>
							<Photo
								image={GALLERY[3]}
								alt={items[3].alt}
								sizes="(max-width: 900px) 46vw, 17vw"
								treatment="ink"
							/>
							<figcaption className="cutout__caption">{items[3].caption}</figcaption>
						</figure>

						<Starburst variant="rough" size={84} className={styles.star} />
					</CropMarks>
				</div>
			</div>
		</section>
	);
}
