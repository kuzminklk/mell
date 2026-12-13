import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import Stamp from '@/components/brand/Stamp';
import CtaBar from '@/components/ui/CtaBar';
import {stripPrintColon} from './labels';
import styles from './VisitBlock.module.css';

/** Closing paper band: address, phone and hours as one clear block. */
export default async function VisitBlock() {
	const t = await getTranslations('home.visit');
	const poster = await getTranslations('poster.home');
	const visitPoster = await getTranslations('poster.visit');
	const hours = await getTranslations('poster.hours');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const nav = await getTranslations('nav');
	const sectionLabels = poster.raw('sectionLabels') as string[];

	return (
		<section className={`band band--paper ${styles.band}`} aria-labelledby="visit-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<p className={`label ${styles.label}`}>{stripPrintColon(sectionLabels[5])}</p>
					<h2 id="visit-title" className={`poster-title ${styles.title}`}>
						{t('title')}
					</h2>
				</div>

				<div className={styles.block}>
					<div className={styles.facts}>
						<a href={site.phoneHref} className={styles.phone}>
							{site.phone}
						</a>
						<p className={`typewriter ${styles.hours}`}>{common('openFrom')}</p>
						<p className={`typewriter ${styles.hint}`}>{common('hoursNote')}</p>
					</div>

					<Stamp tone="red" size="sm" className={styles.stamp}>
						{stripPrintColon(visitPoster('note'))}
					</Stamp>

					<CtaBar
						href={site.phoneHref}
						tone="ink"
						size="bar"
						arrows="in"
						className={styles.cta}
					>
						{t('bookCta')}
					</CtaBar>

					<div className={styles.smallPrint}>
						<p className={`typewriter ${styles.smallItem}`}>{hours('lateNote')}</p>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={`typewriter ${styles.smallItem} ${styles.instagram}`}
						>
							{site.instagramHandle}
							<span className="sr-only">{a11y('external')}</span>
						</a>
						<Link
							href="/visit"
							className={`typewriter ${styles.smallItem} ${styles.visitLink}`}
						>
							{nav('visit')} →
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
