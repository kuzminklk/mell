import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {stripPrintColon} from './labels';
import styles from './Experiences.module.css';

type ExperienceItem = {
	num: string;
	title: string;
	text: string;
	tag: string;
};

/** Paper "what's inside" band: a clean numbered print list, no photo cards. */
export default async function Experiences() {
	const t = await getTranslations('home.experiences');
	const poster = await getTranslations('poster.home');
	const items = t.raw('items') as ExperienceItem[];
	const sectionLabels = poster.raw('sectionLabels') as string[];

	return (
		<section
			id="experiences"
			className={`band band--paper ${styles.band}`}
			aria-labelledby="experiences-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<div className={styles.headCopy}>
						<p className={`label ${styles.label}`}>
							{stripPrintColon(sectionLabels[1])}
						</p>
						<h2 id="experiences-title" className={`poster-title ${styles.title}`}>
							{t('title')}
						</h2>
					</div>
					<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
				</div>

				<ol className={styles.list}>
					{items.map((item) => (
						<li key={item.num} className={styles.row}>
							<span className={`typewriter ${styles.num}`} aria-hidden="true">
								{item.num}
							</span>
							<h3 className={`poster-title poster-title--sm ${styles.rowTitle}`}>
								{item.title}
							</h3>
							<p className={styles.rowText}>{item.text}</p>
							<span className={`typewriter ${styles.tag}`}>{item.tag}</span>
						</li>
					))}
				</ol>

				<Link href="/play" className={`typewriter ${styles.more}`}>
					{t('cta')} →
				</Link>
			</div>
		</section>
	);
}
