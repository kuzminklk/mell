import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import CropMarks from '@/components/ui/CropMarks';
import Starburst from '@/components/brand/Starburst';
import styles from './PlayHero.module.css';

type GalleryItem = {alt: string; caption: string};

/** Splits a title so the last word can be printed as the one outlined line. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

/** v3 paper hero for /play: eyebrow, giant headline, lead, two mono prints, CTA bar. */
export default async function PlayHero() {
	const t = await getTranslations('play');
	const shared = await getTranslations('poster.shared');
	const galleryPage = await getTranslations('galleryPage');

	const items = galleryPage.raw('items') as GalleryItem[];
	const [head, tail] = splitTitle(t('hero.title'));

	return (
		<section
			className={`band band--paper band--airy ${styles.hero}`}
			aria-labelledby="play-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{t('hero.kicker')}</p>
					<h1 id="play-title" className={`poster-title poster-title--xl ${styles.title}`}>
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
								image={PAGE.playBilliard}
								treatment="ink"
								alt={t('hero.caption')}
								sizes="(max-width: 900px) 86vw, 32vw"
								priority
							/>
							<figcaption className="cutout__caption">{t('hero.caption')}</figcaption>
						</figure>
						<figure className={`cutout cutout--sm ${styles.printB}`}>
							<Photo
								image={PAGE.playPs5}
								treatment="halftone"
								alt={items[8]?.alt ?? ''}
								sizes="(max-width: 900px) 46vw, 16vw"
							/>
						</figure>
					</CropMarks>
					<Starburst variant="rough" className={styles.star} size={62} />
				</div>
			</div>
		</section>
	);
}
