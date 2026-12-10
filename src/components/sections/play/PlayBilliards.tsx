import {getTranslations} from 'next-intl/server';
import {GALLERY, PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import NumberChip from '@/components/ui/NumberChip';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, Scribble} from '@/components/brand/Doodles';
import styles from './PlayBilliards.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Billiards band on ink: duotone print collage, fact leaders and the booking-rules table. */
export default async function PlayBilliards() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const shared = await getTranslations('poster.shared');
	const galleryPage = await getTranslations('galleryPage');

	const facts = t.raw('billiards.facts') as Fact[];
	const rules = poster.raw('rules') as string[];
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const annotations = poster.raw('annotations') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const notes = shared.raw('notes') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	return (
		<section
			id="billiards"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="play-billiards-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{t('billiards.num')}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="play-billiards-title"
						kicker={labelText(sectionLabels[0] ?? '')}
						index={t('billiards.num')}
						title={t('billiards.title')}
						lead={t('billiards.lead')}
						ghost
					/>
					<Sticker tone="red" tilt="right" size="lg" className={styles.headSticker}>
						{experienceStickers[0]}
					</Sticker>
				</div>

				<div className={styles.body}>
					<div className={styles.factsColumn}>
						<dl className={styles.facts}>
							{facts.map((fact) => (
								<div className={styles.factRow} key={fact.label}>
									<dt className="label">{fact.label}</dt>
									<span className="leader leader--dotted" aria-hidden="true" />
									<dd className={`fact ${styles.factValue}`}>{fact.value}</dd>
								</div>
							))}
						</dl>

						<ul className={styles.annotations}>
							{[annotations[0], annotations[1]].map((note) =>
								note ? (
									<li key={note}>
										<span className="label">{labelText(note)}</span>
									</li>
								) : null,
							)}
						</ul>

						<div className={styles.noteWrap}>
							<p className="annotation">{t('billiards.note')}</p>
							<Scribble
								variant="underline"
								className={`doodle-paper ${styles.scribble}`}
								size={210}
							/>
						</div>

						<p className={`annotation ${styles.handNote}`}>
							{notes[0]}
							<DoodleArrow
								variant="curve"
								className={`doodle-red ${styles.noteArrow}`}
								size={120}
							/>
						</p>
					</div>

					<div className={styles.collage}>
						<figure
							className={`paper-frame paper-frame--red paper-frame--taped ${styles.shotA}`}
						>
							<Photo
								image={GALLERY[0]}
								alt={items[0]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 34vw"
								duotone="red"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[0]?.caption}
							</figcaption>
						</figure>

						<figure className={`paper-frame ${styles.shotB}`}>
							<Photo
								image={PAGE.playBilliard}
								alt={t('hero.caption')}
								sizes="(max-width: 900px) 44vw, 15vw"
								duotone="halftone"
								print
							/>
						</figure>

						<Starburst variant="spiked" outline className={styles.star} size={150} />
					</div>
				</div>

				<div className={styles.rulesBlock}>
					<div className={styles.rulesHead}>
						<p className="label">{labelText(sectionLabels[3] ?? '')}</p>
						<h3 className={`poster-title poster-title--sm ${styles.rulesTitle}`}>
							{poster('rulesTitle')}
						</h3>
					</div>

					<table className={`poster-table ${styles.rulesTable}`}>
						<caption className="sr-only">{poster('rulesTitle')}</caption>
						<tbody>
							{rules.map((rule, index) => (
								<tr key={rule}>
									<th scope="row" className={styles.rulesNum}>
										<NumberChip
											n={String(index + 1).padStart(2, '0')}
											tone="red"
										/>
									</th>
									<td className={styles.ruleText}>{rule}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</section>
	);
}
