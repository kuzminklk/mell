import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import {stripPrintColon} from './labels';
import styles from './MenuTeaser.module.css';

type MenuCategory = {
	id: string;
	num: string;
	title: string;
	note: string;
	items: {name: string; text: string}[];
};

/** Deeper-paper menu band: a typed dish list, one mono food print, one CTA bar. */
export default async function MenuTeaser() {
	const t = await getTranslations('home.menuTeaser');
	const poster = await getTranslations('poster.home');
	const menu = await getTranslations('poster.menu');
	const menuPage = await getTranslations('menuPage');
	const gallery = await getTranslations('galleryPage');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const categories = menuPage.raw('categories') as MenuCategory[];
	const lines = menu.raw('lines') as string[];

	const kitchen = categories[0]?.items ?? [];
	const bar = categories[1]?.items ?? [];

	return (
		<section className={`band band--paper ${styles.band}`} aria-labelledby="menu-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<div className={styles.headCopy}>
						<p className={`label ${styles.label}`}>
							{stripPrintColon(sectionLabels[2])}
						</p>
						<h2 id="menu-title" className={`poster-title ${styles.title}`}>
							{t('title')}
						</h2>
					</div>
					<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
				</div>

				<div className={styles.grid}>
					<div className={styles.lists}>
						<div className={styles.listBlock}>
							<p className={`label ${styles.listLabel}`}>
								{stripPrintColon(categories[0]?.title ?? '')}
							</p>
							<ul className={styles.list}>
								{kitchen.map((item) => (
									<li key={item.name}>{item.name}</li>
								))}
							</ul>
						</div>
						<div className={styles.listBlock}>
							<p className={`label ${styles.listLabel}`}>
								{stripPrintColon(categories[1]?.title ?? '')}
							</p>
							<ul className={styles.list}>
								{bar.map((item) => (
									<li key={item.name}>{item.name}</li>
								))}
							</ul>
						</div>
					</div>

					<figure className={`cutout cutout--flat ${styles.photo}`}>
						<Photo
							image={PAGE.menuBurger}
							alt={gallery('items.5.alt')}
							sizes="(max-width: 900px) 60vw, 22vw"
							treatment="ink"
						/>
					</figure>
				</div>

				<div className={styles.foot}>
					<p className={`typewriter ${styles.note}`}>{lines[0]}</p>
					<p className={`typewriter ${styles.note}`}>{lines[1]}</p>
				</div>

				<Link href="/menu" className={`cta-bar ${styles.cta}`}>
					<span className="cta-bar__arrow" aria-hidden="true">
						→
					</span>
					<span className="cta-bar__label">{t('cta')}</span>
					<span className="cta-bar__arrow" aria-hidden="true">
						←
					</span>
				</Link>
			</div>
		</section>
	);
}
