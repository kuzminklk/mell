import {getTranslations} from 'next-intl/server';
import {HERO} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Marquee from '@/components/ui/Marquee';
import styles from './EventsFormats.module.css';

type FormatItem = {num: string; title: string; text: string};
type Formats = {kicker: string; title: string; items: FormatItem[]};
type GalleryItem = {alt: string; caption: string};

/** Celebration formats: birthdays, corporate nights, tournaments and game evenings. */
export default async function EventsFormats() {
	const t = await getTranslations('eventsPage');
	const galleryPage = await getTranslations('galleryPage');
	const formats = t.raw('formats') as Formats;
	const items = galleryPage.raw('items') as GalleryItem[];
	const runnable = formats.items.map((item) => item.title);

	return (
		<section
			id="formats"
			className={`section ${styles.section}`}
			aria-labelledby="events-formats-title"
		>
			<div className={`container ${styles.inner}`}>
				<header className={styles.header}>
					<div className={styles.headerCopy}>
						<p className="kicker">{formats.kicker}</p>
						<h2 id="events-formats-title" className="display-title">
							{formats.title}
						</h2>
					</div>
					<Starburst className={styles.headerStar} size={70} />
				</header>

				<Marquee items={runnable} speed="slow" className={styles.marquee} />

				<div className={styles.band}>
					<Photo
						image={HERO.room}
						alt={items[3].alt}
						sizes="(max-width: 900px) 92vw, 72vw"
						frame="cream"
						caption={t('hero.caption')}
						className={styles.bandPhoto}
					/>
				</div>

				<ol className={styles.grid}>
					{formats.items.map((item, index) => (
						<li
							key={item.num}
							className={styles.card}
							data-accent={index === 2 ? 'true' : undefined}
						>
							<span className={styles.num} aria-hidden="true">
								{item.num}
							</span>
							<h3 className={styles.title}>{item.title}</h3>
							<p className={styles.text}>{item.text}</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
