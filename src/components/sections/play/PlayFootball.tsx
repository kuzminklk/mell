import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import styles from './PlayFootball.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Table-football band printed in billiard red: giant facts beside the foosball photo. */
export default async function PlayFootball() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const shared = await getTranslations('poster.shared');
	const galleryPage = await getTranslations('galleryPage');

	const facts = t.raw('football.facts') as Fact[];
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	return (
		<section
			id="football"
			className={`band band--red ${styles.section}`}
			aria-labelledby="play-football-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{t('football.num')}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="play-football-title"
						kicker={labelText(sectionLabels[2] ?? '')}
						index={t('football.num')}
						title={t('football.title')}
						lead={t('football.lead')}
					/>
					<Sticker tone="cream" tilt="right" size="lg" className={styles.headSticker}>
						{experienceStickers[2]}
					</Sticker>
				</div>

				<div className={styles.body}>
					<dl className={styles.facts}>
						{facts.map((fact) => (
							<div className={styles.fact} key={fact.label}>
								<dt className="label">{fact.label}</dt>
								<dd className={`fact ${styles.factValue}`}>{fact.value}</dd>
							</div>
						))}
					</dl>

					<div className={styles.media}>
						<figure className={`paper-frame paper-frame--taped ${styles.shot}`}>
							<Photo
								image={GALLERY[11]}
								alt={items[11]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 30vw"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[11]?.caption}
							</figcaption>
						</figure>
						<Starburst variant="spiked" outline className={styles.star} size={120} />
						<p className={`annotation ${styles.note}`}>{t('football.note')}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
