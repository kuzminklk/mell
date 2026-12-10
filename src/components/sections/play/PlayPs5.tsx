import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import {Scribble} from '@/components/brand/Doodles';
import styles from './PlayPs5.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** PlayStation band on paper: games as sticker chips, a duotone print and giant facts. */
export default async function PlayPs5() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const shared = await getTranslations('poster.shared');
	const galleryPage = await getTranslations('galleryPage');

	const facts = t.raw('ps5.facts') as Fact[];
	const games = t.raw('ps5.games') as string[];
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const annotations = poster.raw('annotations') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	return (
		<section
			id="ps5"
			className={`band band--paper ${styles.section}`}
			aria-labelledby="play-ps5-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{t('ps5.num')}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="play-ps5-title"
						kicker={labelText(sectionLabels[1] ?? '')}
						index={t('ps5.num')}
						title={t('ps5.title')}
						lead={t('ps5.lead')}
					/>
					<Sticker tone="ink" tilt="left" size="lg" className={styles.headSticker}>
						{experienceStickers[1]}
					</Sticker>
				</div>

				<div className={styles.body}>
					<div className={styles.media}>
						<figure
							className={`paper-frame paper-frame--red paper-frame--taped ${styles.shot}`}
						>
							<Photo
								image={PAGE.playPs5}
								alt={items[8]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 32vw"
								duotone="cream"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[8]?.caption}
							</figcaption>
						</figure>
						<Scribble
							variant="circle"
							className={`doodle-ink ${styles.circle}`}
							size={230}
						/>
						<Starburst variant="sparkle" className={styles.star} size={64} />
					</div>

					<div className={styles.content}>
						<p className="label">{t('ps5.gamesLabel')}</p>
						<ul className={styles.games}>
							{games.map((game, index) => (
								<li key={game}>
									<Sticker
										tone={index % 2 === 0 ? 'outline' : 'cream'}
										tilt={index % 2 === 0 ? 'left' : 'right'}
										size="lg"
									>
										{game}
									</Sticker>
								</li>
							))}
						</ul>

						<dl className={styles.facts}>
							{facts.map((fact) => (
								<div className={styles.fact} key={fact.label}>
									<dt className="label">{fact.label}</dt>
									<dd className={`fact ${styles.factValue}`}>{fact.value}</dd>
								</div>
							))}
						</dl>

						<p className={`annotation ${styles.note}`}>{t('ps5.note')}</p>
						<p className={styles.annotationLine}>
							<span className="label">{labelText(annotations[2] ?? '')}</span>
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
