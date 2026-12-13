import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import NumberChip from '@/components/ui/NumberChip';
import styles from './PlayBilliards.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};
type Step = {num: string; title: string; text: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** One calm billiards band: facts as a leader list, PS5/football as mono notes, simple rules table. */
export default async function PlayBilliards() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const galleryPage = await getTranslations('galleryPage');

	const facts = t.raw('billiards.facts') as Fact[];
	const footballFacts = t.raw('football.facts') as Fact[];
	const games = t.raw('ps5.games') as string[];
	const rules = poster.raw('rules') as string[];
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const bookingSteps = t.raw('booking.steps') as Step[];
	const items = galleryPage.raw('items') as GalleryItem[];

	return (
		<section
			id="billiards"
			className={`band band--ink band--calm ${styles.section}`}
			aria-labelledby="play-billiards-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<SectionHeading
					id="play-billiards-title"
					kicker={labelText(sectionLabels[0] ?? '')}
					title={t('billiards.title')}
					lead={t('billiards.lead')}
				/>

				<div className={styles.grid}>
					<div className={styles.details}>
						<dl className={styles.facts}>
							{facts.map((fact) => (
								<div className={styles.factRow} key={fact.label}>
									<dt className="label">{fact.label}</dt>
									<span className="leader leader--dotted" aria-hidden="true" />
									<dd className="fact">{fact.value}</dd>
								</div>
							))}
						</dl>

						<div className={styles.monoNotes}>
							<p className="label">{t('ps5.gamesLabel')}</p>
							<p className="typewriter">{games.join(' · ')}</p>
							<p className={`typewriter ${styles.footballLine}`}>
								{t('football.title')} —{' '}
								{footballFacts
									.map((fact) => `${fact.label}: ${fact.value}`)
									.join(' · ')}
							</p>
						</div>

						<div className={styles.rules}>
							<h3 className={`poster-title poster-title--sm ${styles.rulesTitle}`}>
								{poster('rulesTitle')}
							</h3>
							<table className={`poster-table ${styles.rulesTable}`}>
								<caption className="sr-only">{poster('rulesTitle')}</caption>
								<tbody>
									{rules.map((rule, index) => (
										<tr key={rule}>
											<th scope="row" className={styles.rulesNum}>
												<NumberChip
													n={String(index + 1).padStart(2, '0')}
													tone="paper"
												/>
											</th>
											<td className="typewriter">{rule}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>

					<div className={styles.media}>
						<figure className="cutout cutout--torn">
							<Photo
								image={GALLERY[0]}
								treatment="ink"
								alt={items[0]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 34vw"
							/>
							<figcaption className="cutout__caption">{items[0]?.caption}</figcaption>
						</figure>
						<p className={`annotation ${styles.hand}`}>{t('billiards.note')}</p>
						<p className={`typewriter ${styles.stepsLine}`}>
							{bookingSteps.map((step) => step.title).join(' · ')}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
