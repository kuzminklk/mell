import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import NumberChip from '@/components/ui/NumberChip';
import styles from './EventsFormats.module.css';

type FormatItem = {num: string; title: string; text: string};
type Formats = {kicker: string; title: string; items: FormatItem[]};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** One calm formats band: four numbered rows and a single monochrome celebration print. */
export default async function EventsFormats() {
	const t = await getTranslations('eventsPage');
	const poster = await getTranslations('poster.events');

	const formats = t.raw('formats') as Formats;
	const sectionLabels = poster.raw('sectionLabels') as string[];

	return (
		<section
			id="formats"
			className={`band band--ink band--calm ${styles.section}`}
			aria-labelledby="events-formats-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<SectionHeading
					id="events-formats-title"
					kicker={labelText(sectionLabels[0] ?? '')}
					title={formats.title}
				/>

				<div className={styles.grid}>
					<ol className={styles.rows}>
						{formats.items.map((item) => (
							<li className={styles.row} key={item.num}>
								<NumberChip n={item.num} tone="paper" />
								<div className={styles.rowBody}>
									<h3 className={`poster-title poster-title--xs`}>
										{item.title}
									</h3>
									<p className="smallprint">{item.text}</p>
								</div>
							</li>
						))}
					</ol>

					<div className={styles.media}>
						<figure className="cutout cutout--torn">
							<Photo
								image={PAGE.eventsTable}
								treatment="ink"
								alt={t('hero.caption')}
								sizes="(max-width: 900px) 92vw, 28vw"
							/>
						</figure>
						<p className="typewriter">{poster('note')}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
