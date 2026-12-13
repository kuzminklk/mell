import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import CropMarks from '@/components/ui/CropMarks';
import Starburst from '@/components/brand/Starburst';
import styles from './EventsHero.module.css';

type GalleryItem = {alt: string; caption: string};

const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

/** v3 paper hero for /events: eyebrow, giant headline, lead, two prints, one CTA bar. */
export default async function EventsHero() {
	const t = await getTranslations('eventsPage');
	const shared = await getTranslations('poster.shared');
	const galleryPage = await getTranslations('galleryPage');

	const items = galleryPage.raw('items') as GalleryItem[];
	const [head, tail] = splitTitle(t('hero.title'));

	return (
		<section
			className={`band band--paper band--airy ${styles.hero}`}
			aria-labelledby="events-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{t('hero.kicker')}</p>
					<h1
						id="events-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{head ? (
							<>
								{head} <span className="poster-title--outline">{tail}</span>
							</>
						) : (
							tail
						)}
					</h1>
					<p className={`poster-lead ${styles.lead}`}>{t('hero.lead')}</p>
					<CtaBar href={site.phoneHref} className={styles.cta}>
						{shared('ctaBar')}
					</CtaBar>
				</div>

				<div className={styles.collage}>
					<CropMarks className={styles.prints}>
						<figure className={`cutout cutout--taped ${styles.printA}`}>
							<Photo
								image={GALLERY[11]}
								treatment="ink"
								alt={items[11]?.alt ?? ''}
								sizes="(max-width: 900px) 86vw, 32vw"
								priority
							/>
						</figure>
						<figure className={`cutout cutout--sm ${styles.printB}`}>
							<Photo
								image={GALLERY[2]}
								treatment="halftone"
								alt={items[2]?.alt ?? ''}
								sizes="(max-width: 900px) 44vw, 16vw"
							/>
						</figure>
					</CropMarks>
					{/* The hero caption prints on the paper below the print cluster, so
					    the overlapping secondary print can never cover it. */}
					<p className={`annotation ${styles.printCaption}`}>{items[11]?.caption}</p>
					<Starburst variant="rough" className={styles.star} size={62} />
				</div>
			</div>
		</section>
	);
}
