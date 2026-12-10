import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {hours} from '@/content/venue';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import {PrintStar} from '@/components/brand/Doodles';
import CtaBar from '@/components/ui/CtaBar';
import {stripPrintColon} from './labels';
import styles from './VisitBlock.module.css';

/** Opening hours may gain a `closed` flag from the content catalogue. */
type OpeningDay = {open: string; close: string; closed?: boolean};

/** Paper visit band: giant address/phone facts, poster hours table and a printed map card. */
export default async function VisitBlock() {
	const t = await getTranslations('home.visit');
	const visit = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const hoursCopy = await getTranslations('poster.hours');
	const homePoster = await getTranslations('poster.home');
	const shared = await getTranslations('poster.shared');
	const a11y = await getTranslations('a11y');
	const root = await getTranslations();

	const weekdays = root.raw('weekdays') as string[];
	const sectionLabels = homePoster.raw('sectionLabels') as string[];
	const columns = poster.raw('columns') as string[];
	const week = hours as readonly OpeningDay[];

	return (
		<section className={`band band--paper ${styles.band}`} aria-labelledby="visit-title">
			<span className={styles.watermarkClip} aria-hidden="true">
				<span className={`poster-title poster-title--outline ${styles.watermark}`}>
					{visit('hero.kicker')}
				</span>
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<p className={`label ${styles.label}`}>{stripPrintColon(sectionLabels[5])}</p>
					<h2
						id="visit-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{t('title')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
					<Starburst className={styles.star} size={86} variant="spiked" />
				</div>

				<div className={styles.grid}>
					<div className={styles.facts}>
						<div className={styles.fact}>
							<span className={`label ${styles.factLabel}`}>{columns[0]}</span>
							<p className={`fact ${styles.address}`}>{site.addressLine}</p>
						</div>
						<div className={styles.fact}>
							<span className={`label ${styles.factLabel}`}>{t('bookingLabel')}</span>
							<a href={site.phoneHref} className={`fact ${styles.phone}`}>
								{site.phone}
							</a>
						</div>
						<p className={`annotation ${styles.annotation}`}>{t('lead')}</p>
						<div className={styles.links}>
							<a
								href={site.instagram}
								target="_blank"
								rel="noreferrer"
								className={`label ${styles.link}`}
							>
								{site.instagramHandle}
								<span className="sr-only">{a11y('external')}</span>
							</a>
							<a
								href={site.maps.google}
								target="_blank"
								rel="noreferrer"
								className={`label ${styles.link}`}
							>
								{t('mapCta')}
								<span className="sr-only">{a11y('external')}</span>
							</a>
							<a
								href={site.maps.yandex}
								target="_blank"
								rel="noreferrer"
								className={`label ${styles.link}`}
							>
								{t('routeCta')}
								<span className="sr-only">{a11y('external')}</span>
							</a>
						</div>
					</div>

					<div className={styles.hoursWrap}>
						<Sticker tone="red" tilt="right" className={styles.hoursSticker}>
							{hoursCopy('lateNote')}
						</Sticker>
						<p className={`label ${styles.hoursLabel}`}>{t('hoursLabel')}</p>
						<table className={`poster-table ${styles.table}`}>
							<caption className="sr-only">{t('hoursLabel')}</caption>
							<thead>
								<tr>
									<th scope="col">{hoursCopy('dayLabel')}</th>
									<th scope="col">{hoursCopy('hoursLabel')}</th>
								</tr>
							</thead>
							<tbody>
								{week.map((day, index) => (
									<tr key={index} data-closed={day.closed ? 'true' : undefined}>
										<th scope="row">{weekdays[index]}</th>
										<td>
											{day.closed ? (
												<span className="time-cell time-cell--closed">
													{hoursCopy('closedLabel')}
												</span>
											) : (
												<span className="time-cell">
													{day.open}—{day.close}
												</span>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
						<p className={`label ${styles.hoursNote}`}>{visit('hours.note')}</p>
					</div>

					<div className={styles.map}>
						<div className={styles.mapArt} aria-hidden="true">
							<span className={styles.mapGrid} />
							<span className={styles.mapStreet} data-horizontal="true" />
							<span className={styles.mapStreet} data-vertical="true" />
							<span className={styles.mapPin} />
							<PrintStar size={16} className={styles.mapStar} />
						</div>
						<div className={styles.mapMeta}>
							<p className={`label ${styles.mapLabel}`}>{visit('map.title')}</p>
							<p className={`fact--mono ${styles.coords}`}>
								{site.geo.lat.toFixed(6)}, {site.geo.lon.toFixed(6)}
							</p>
							<p className={`mono ${styles.mapNote}`}>{poster('note')}</p>
						</div>
					</div>

					<figure className={`paper-frame paper-frame--taped ${styles.figure}`}>
						<Photo
							image={PAGE.visitEntrance}
							alt={visit('address.note')}
							sizes="(max-width: 900px) 40vw, 13vw"
							className={styles.image}
						/>
					</figure>
				</div>

				<div className={styles.ctaRow}>
					<CtaBar href={site.phoneHref} tone="ink" size="bar" arrows="in">
						{shared('ctaBar')}
					</CtaBar>
					<p className={`label ${styles.ctaNote}`}>{shared('ctaBarNote')}</p>
				</div>
			</div>
		</section>
	);
}
