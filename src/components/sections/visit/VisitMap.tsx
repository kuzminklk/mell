import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import SectionHeading from '@/components/ui/SectionHeading';
import MellMark from '@/components/brand/MellMark';
import Starburst from '@/components/brand/Starburst';
import styles from './VisitMap.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Printed map card and outbound map links (no third-party iframe). */
export default async function VisitMap() {
	const t = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');

	const columns = poster.raw('columns') as string[];

	const links = [
		{href: site.maps.google, label: t('map.google')},
		{href: site.maps.yandex, label: t('map.yandex')},
		{href: site.maps.osm, label: t('map.osm')},
	];

	return (
		<section
			id="map"
			className={`band band--paper ${styles.section}`}
			aria-labelledby="visit-map-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="visit-map-title"
						kicker={labelText(columns[0] ?? '')}
						title={t('map.title')}
						lead={t('map.note')}
					/>
					<div className={styles.links}>
						<ul>
							{links.map((link) => (
								<li key={link.href}>
									<a
										href={link.href}
										target="_blank"
										rel="noreferrer"
										className={styles.link}
									>
										{link.label}
										<span aria-hidden="true">↗</span>
										<span className="sr-only"> ({a11y('external')})</span>
									</a>
								</li>
							))}
						</ul>
					</div>
				</div>

				<div className={styles.body}>
					<div className={styles.mapCard}>
						<div className={styles.mapArt} aria-hidden="true">
							<span className={styles.streetA} />
							<span className={styles.streetB} />
							<span className={styles.streetC} />
							<span className={styles.route} />
							<Starburst
								variant="spiked"
								outline
								className={styles.pinStar}
								size={120}
							/>
							<span className={styles.pin}>
								<MellMark size={26} />
							</span>
						</div>
						<p className={`mono ${styles.coords}`}>
							{site.geo.lat}, {site.geo.lon}
						</p>
						<span className={`label ${styles.cardLabel}`}>{common('city')}</span>
					</div>

					<dl className={`smallprint smallprint--2 ${styles.columns}`}>
						<div className={styles.column}>
							<dt className="label">{columns[0]}</dt>
							<dd className={`fact--mono ${styles.columnValue}`}>
								{site.addressLine}
							</dd>
						</div>
						<div className={styles.column}>
							<dt className="label">{columns[1]}</dt>
							<dd className={`fact--mono ${styles.columnValue}`}>
								{common('openFrom')}
							</dd>
						</div>
						<div className={styles.column}>
							<dt className="label">{columns[2]}</dt>
							<dd className={`fact--mono ${styles.columnValue}`}>
								<a href={site.phoneHref}>{site.phone}</a>
							</dd>
						</div>
						<div className={styles.column}>
							<dt className="label">{columns[3]}</dt>
							<dd className={`fact--mono ${styles.columnValue}`}>
								<a href={site.instagram} target="_blank" rel="noreferrer">
									{site.instagramHandle}
									<span className="sr-only"> ({a11y('external')})</span>
								</a>
							</dd>
						</div>
					</dl>
				</div>
			</div>
		</section>
	);
}
