import {getTranslations} from 'next-intl/server';
import SectionHeading from '@/components/ui/SectionHeading';
import NumberChip from '@/components/ui/NumberChip';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import styles from './EventsFormats.module.css';

type FormatItem = {num: string; title: string; text: string};
type Formats = {kicker: string; title: string; items: FormatItem[]};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Celebration formats as numbered poster cards on ink. */
export default async function EventsFormats() {
	const t = await getTranslations('eventsPage');
	const poster = await getTranslations('poster.events');

	const formats = t.raw('formats') as Formats;
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const stickers = poster.raw('stickers') as string[];

	return (
		<section
			id="formats"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="events-formats-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="events-formats-title"
						kicker={labelText(sectionLabels[0] ?? '')}
						index={String(formats.items.length).padStart(2, '0')}
						title={formats.title}
						ghost
					/>
					<Starburst variant="spiked" outline className={styles.star} size={130} />
				</div>

				<ol className={styles.grid}>
					{formats.items.map((item, index) => (
						<li className={styles.card} key={item.num}>
							<div className={styles.cardHead}>
								<NumberChip n={item.num} tone="red" size="lg" />
								<Sticker
									tone={index === 2 ? 'red' : 'cream'}
									tilt={index % 2 === 0 ? 'left' : 'right'}
									size="lg"
								>
									{stickers[index]}
								</Sticker>
							</div>
							<h3 className={`poster-title poster-title--sm ${styles.cardTitle}`}>
								{item.title}
							</h3>
							<p className={`poster-smallprint ${styles.cardText}`}>{item.text}</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
