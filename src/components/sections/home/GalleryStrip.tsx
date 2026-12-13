import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import {stripPrintColon} from './labels';
import styles from './GalleryStrip.module.css';

type GalleryItem = {alt: string; caption: string};

const INDEXES = [8, 9, 10] as const;

/** Ink gallery strip: three cut-out mono prints, tiny index labels, one link. */
export default async function GalleryStrip() {
	const t = await getTranslations('home.gallery');
	const poster = await getTranslations('poster.home');
	const gallery = await getTranslations('galleryPage');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const items = gallery.raw('items') as GalleryItem[];

	return (
		<section className={`band band--ink ${styles.band}`} aria-labelledby="gallery-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<div className={styles.headCopy}>
						<p className={`label ${styles.label}`}>
							{stripPrintColon(sectionLabels[3])}
						</p>
						<h2 id="gallery-title" className={`poster-title ${styles.title}`}>
							{t('title')}
						</h2>
					</div>
					<div className={styles.aside}>
						<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
						<Link href="/gallery" className={`typewriter ${styles.more}`}>
							{t('cta')} →
						</Link>
					</div>
				</div>

				<ul className={styles.grid}>
					{INDEXES.map((index, position) => {
						const item = items[index] ?? items[0];
						return (
							<li key={index} className={styles.item}>
								<figure
									className={`cutout ${position === 1 ? 'cutout--taped' : 'cutout--flat'} ${styles.figure}`}
								>
									<Photo
										image={GALLERY[index]}
										alt={item.alt}
										sizes="(max-width: 900px) 60vw, 24vw"
										treatment="ink"
									/>
								</figure>
								<p className={`typewriter ${styles.index}`}>
									{String(position + 1).padStart(2, '0')}
								</p>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
