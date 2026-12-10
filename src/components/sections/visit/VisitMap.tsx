import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import MellMark from '@/components/brand/MellMark';
import styles from './VisitMap.module.css';

type MapBlock = {title: string; google: string; yandex: string; osm: string; note: string};

/** The designed map panel: coordinates, a red pin and outbound map links (no third-party iframe). */
export default async function VisitMap() {
	const t = await getTranslations('visitPage');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const map = t.raw('map') as MapBlock;

	const links = [
		{href: site.maps.google, label: map.google},
		{href: site.maps.yandex, label: map.yandex},
		{href: site.maps.osm, label: map.osm},
	];

	return (
		<section id="map" className={`section ${styles.section}`} aria-labelledby="visit-map-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('hero.kicker')}</p>
					<h2 id="visit-map-title" className="display-title">
						{map.title}
					</h2>
					<p className={`lead ${styles.lead}`}>{map.note}</p>

					<ul className={styles.links}>
						{links.map((link) => (
							<li key={link.href}>
								<a
									href={link.href}
									target="_blank"
									rel="noreferrer"
									className="btn btn--ghost btn--small"
								>
									{link.label}
									<ArrowIcon size={12} />
									<span className="sr-only"> ({a11y('external')})</span>
								</a>
							</li>
						))}
					</ul>

					<p className={`mono ${styles.city}`}>{common('city')}</p>
				</div>

				<div className={`${styles.panel} grain`}>
					<div className={styles.mapArt} aria-hidden="true">
						<span className={styles.roadA} />
						<span className={styles.roadB} />
						<span className={styles.street} />
						<span className={styles.route} />
						<Starburst className={styles.pinStar} size={132} variant="rays" />
						<span className={styles.pin}>
							<MellMark size={30} />
						</span>
					</div>
					<p className={`mono ${styles.coords}`}>
						{site.geo.lat}, {site.geo.lon}
					</p>
				</div>
			</div>
		</section>
	);
}
