import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import Note from '@/components/brand/Note';
import styles from './PlayBilliards.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};

/** Red-felt billiards block: Russian and American pool, facts and a rotated venue photo. */
export default async function PlayBilliards() {
	const t = await getTranslations('play');
	const galleryPage = await getTranslations('galleryPage');
	const facts = t.raw('billiards.facts') as Fact[];
	const items = galleryPage.raw('items') as GalleryItem[];
	const photo = items[0];

	return (
		<section
			id="billiards"
			className={`section surface-felt ${styles.section}`}
			aria-labelledby="play-billiards-title"
		>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('billiards.kicker')}</p>
					<div className={styles.heading}>
						<span className={`numeral numeral--red ${styles.index}`} aria-hidden="true">
							{t('billiards.num')}
						</span>
						<h2 id="play-billiards-title" className="display-title">
							{t('billiards.title')}
						</h2>
					</div>
					<p className={`lead ${styles.lead}`}>{t('billiards.lead')}</p>
					<dl className={styles.facts}>
						{facts.map((fact) => (
							<div key={fact.label} className={styles.fact}>
								<dt className="mono">{fact.label}</dt>
								<dd className={styles.factValue}>{fact.value}</dd>
							</div>
						))}
					</dl>
					<Note tone="gold" className={styles.note}>
						{t('billiards.note')}
					</Note>
				</div>

				<div className={styles.media}>
					<Photo
						image={GALLERY[0]}
						alt={photo.alt}
						sizes="(max-width: 900px) 92vw, 38vw"
						frame="red"
						tilt="right"
						caption={photo.caption}
						grain
						className={styles.photo}
					/>
					<Sticker tone="gold" tilt="left" className={styles.sticker}>
						{t('billiards.kicker')}
					</Sticker>
					<Starburst className={styles.star} size={74} />
					<span className={styles.ball} aria-hidden="true" />
				</div>
			</div>
		</section>
	);
}
