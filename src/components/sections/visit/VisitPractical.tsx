import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {hours} from '@/content/venue';
import SectionHeading from '@/components/ui/SectionHeading';
import MellMark from '@/components/brand/MellMark';
import styles from './VisitPractical.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** One practical ink band: address/phone facts, printed hours table and a small map print. */
export default async function VisitPractical() {
	const t = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const hoursPoster = await getTranslations('poster.hours');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const all = await getTranslations();

	const weekdays = all.raw('weekdays') as string[];
	const mapLinks = [
		{href: site.maps.google, label: t('map.google')},
		{href: site.maps.yandex, label: t('map.yandex')},
		{href: site.maps.osm, label: t('map.osm')},
	];

	return (
		<section
			id="practical"
			className={`band band--ink band--calm ${styles.section}`}
			aria-labelledby="visit-practical-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<SectionHeading
					id="visit-practical-title"
					kicker={labelText(poster('eyebrow'))}
					title={t('address.text')}
				/>

				<div className={styles.grid}>
					<div className={styles.contact}>
						<div className={styles.factBlock}>
							<p className="label">{t('contacts.phoneLabel')}</p>
							<a href={site.phoneHref} className={`fact ${styles.phone}`}>
								{site.phone}
							</a>
						</div>

						<div className={styles.factBlock}>
							<p className="label">{t('contacts.instagramLabel')}</p>
							<a
								href={site.instagram}
								target="_blank"
								rel="noreferrer"
								className={`typewriter ${styles.instagram}`}
							>
								{site.instagramHandle}
								<span className="sr-only"> ({a11y('external')})</span>
							</a>
						</div>

						<p className={`annotation ${styles.hand}`}>{t('address.note')}</p>

						<div className={styles.mapLinks}>
							<p className="label">{t('map.title')}</p>
							<ul className={styles.links}>
								{mapLinks.map((link) => (
									<li key={link.href}>
										<a
											href={link.href}
											target="_blank"
											rel="noreferrer"
											className="typewriter"
										>
											{link.label}
											<span className="sr-only"> ({a11y('external')})</span>
										</a>
									</li>
								))}
							</ul>
						</div>
					</div>

					<div className={styles.hours}>
						<h3 className="poster-title poster-title--sm">{t('hours.title')}</h3>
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
												<span className="cell--closed">
													{common('closed')}
												</span>
											) : (
												<span className="typewriter">
													{day.open} — {day.close}
												</span>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
						<p className={`typewriter ${styles.hoursNote}`}>{t('hours.note')}</p>
					</div>

					<figure className={`cutout cutout--sm ${styles.mapFigure}`}>
						<div className={styles.mapArt} aria-hidden="true">
							<span className={styles.streetA} />
							<span className={styles.streetB} />
							<span className={styles.route} />
							<span className={styles.pin}>
								<MellMark size={22} />
							</span>
						</div>
						<figcaption className="cutout__caption">{t('map.note')}</figcaption>
					</figure>
				</div>
			</div>
		</section>
	);
}
