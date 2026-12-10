import {getTranslations} from 'next-intl/server';
import {hours} from '@/content/venue';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import styles from './VisitHours.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Opening hours printed as a poster table, with closed days on red cells. */
export default async function VisitHours() {
	const t = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const hoursPoster = await getTranslations('poster.hours');
	const common = await getTranslations('common');
	const all = await getTranslations();

	const weekdays = all.raw('weekdays') as string[];
	const columns = poster.raw('columns') as string[];

	return (
		<section
			id="hours"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="visit-hours-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<SectionHeading
					id="visit-hours-title"
					kicker={labelText(columns[1] ?? '')}
					title={t('hours.title')}
					ghost
				/>

				<div className={styles.body}>
					<table className={`poster-table ${styles.table}`}>
						<caption className="sr-only">{t('hours.title')}</caption>
						<thead>
							<tr>
								<th scope="col">{hoursPoster('dayLabel')}</th>
								<th scope="col">{hoursPoster('hoursLabel')}</th>
							</tr>
						</thead>
						<tbody>
							{hours.map((day, index) => (
								<tr key={weekdays[index]}>
									<th scope="row" className={styles.day}>
										{weekdays[index]}
									</th>
									<td>
										{day.closed ? (
											<span className="time-cell time-cell--closed">
												{hoursPoster('closedLabel')}
											</span>
										) : (
											<span className="time-cell">
												{day.open} — {day.close}
											</span>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>

					<div className={styles.side}>
						<div className={styles.stickers}>
							<Sticker tone="red" tilt="left" size="lg">
								{hoursPoster('note')}
							</Sticker>
							<Sticker tone="cream" tilt="right" size="lg">
								{hoursPoster('lateNote')}
							</Sticker>
						</div>

						<p className={`annotation ${styles.note}`}>{t('hours.note')}</p>
						<p className={`smallprint ${styles.openFrom}`}>{common('openFrom')}</p>

						<Starburst variant="spiked" outline className={styles.star} size={150} />
					</div>
				</div>
			</div>
		</section>
	);
}
