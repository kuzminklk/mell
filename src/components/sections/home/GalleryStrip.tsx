import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {HOME_GALLERY} from '@/content/pages';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import {PrintStar} from '@/components/brand/Doodles';
import {stripPrintColon} from './labels';
import styles from './GalleryStrip.module.css';

type GalleryItem = {alt: string; caption: string};

const DUOTONES = ['red', 'none', 'cream', 'halftone', 'none', 'none'] as const;

/** Ink contact-sheet band: six overlapping prints with tiny mono captions. */
export default async function GalleryStrip() {
	const t = await getTranslations('home.gallery');
	const poster = await getTranslations('poster.gallery');
	const homePoster = await getTranslations('poster.home');
	const gallery = await getTranslations('galleryPage');
	const items = gallery.raw('items') as GalleryItem[];
	const sectionLabels = homePoster.raw('sectionLabels') as string[];

	return (
		<section className={`band band--ink ${styles.band}`} aria-labelledby="gallery-title">
			<span className={styles.watermarkClip} aria-hidden="true">
				<span className={`poster-title poster-title--outline ${styles.watermark}`}>
					{t('kicker')}
				</span>
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						kicker={stripPrintColon(sectionLabels[3])}
						title={t('title')}
						lead={t('lead')}
						align="split"
						id="gallery-title"
						titleClassName={styles.title}
						aside={
							<>
								<p className={`label ${styles.counter}`}>{poster('counter')}</p>
								<Link
									href="/gallery"
									className={`cta-bar cta-bar--paper cta-bar--sm ${styles.cta}`}
								>
									<span className="cta-bar__arrow" aria-hidden="true">
										→
									</span>
									<span className="cta-bar__label">{t('cta')}</span>
									<span className="cta-bar__arrow" aria-hidden="true">
										←
									</span>
								</Link>
							</>
						}
					/>
					<PrintStar size={18} className={styles.headStar} />
				</div>

				<div className={styles.sheet}>
					<ul className={styles.grid}>
						{HOME_GALLERY.map((image, index) => {
							const item = items[index] ?? items[0];
							const duotone = DUOTONES[index] ?? 'none';
							return (
								<li key={image.src} className={styles.item}>
									<figure className={`paper-frame ${styles.figure}`}>
										<Photo
											image={image}
											alt={item.alt}
											sizes="(max-width: 640px) 44vw, (max-width: 1000px) 30vw, 21vw"
											duotone={duotone === 'none' ? undefined : duotone}
											className={styles.image}
										/>
									</figure>
									<figcaption className={styles.caption}>
										<span
											className={`label ${styles.captionIndex}`}
											aria-hidden="true"
										>
											{String(index + 1).padStart(2, '0')}
										</span>
										<span className={`annotation ${styles.captionText}`}>
											{item.caption}
										</span>
									</figcaption>
								</li>
							);
						})}
					</ul>
					<PrintStar size={22} className={styles.starMid} />
					<PrintStar size={14} className={styles.starSmall} />
				</div>

				<div className={styles.footRow}>
					<p className={`mono ${styles.note}`}>{poster('note')}</p>
					<p className={`label ${styles.footLabel}`}>{poster('counter')}</p>
				</div>
			</div>
		</section>
	);
}
