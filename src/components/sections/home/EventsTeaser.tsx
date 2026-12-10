import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import styles from './EventsTeaser.module.css';

/** Occasions teaser — a numbered list of reasons to gather, next to a pinned venue photo. */
export default async function EventsTeaser() {
	const t = await getTranslations('home.eventsTeaser');
	const events = await getTranslations('eventsPage');
	const items = t.raw('items') as string[];

	return (
		<section
			className={`section--deep ${styles.section}`}
			aria-labelledby="events-teaser-title"
		>
			<div className={`container ${styles.grid}`}>
				<Reveal variant="up" className={styles.copy}>
					<SectionHeading
						kicker={t('kicker')}
						title={t('title')}
						lead={t('lead')}
						id="events-teaser-title"
						titleClassName={styles.title}
						className={styles.heading}
					/>

					<ul className={styles.list}>
						{items.map((item, index) => (
							<li key={item}>
								<Link href="/events" className={styles.row}>
									<span className={`mono ${styles.rowIndex}`} aria-hidden="true">
										{String(index + 1).padStart(2, '0')}
									</span>
									<span className={styles.rowTitle}>{item}</span>
									<ArrowIcon size={16} className={styles.rowArrow} />
								</Link>
							</li>
						))}
					</ul>

					<Link href="/events" className={`link-underline ${styles.cta}`}>
						{t('cta')}
						<ArrowIcon size={12} />
					</Link>
				</Reveal>

				<Reveal variant="fade" delay={120} className={styles.visual}>
					<figure className={styles.figure}>
						<span className={styles.tape} aria-hidden="true" />
						<Photo
							image={PAGE.eventsTable}
							alt={events('hero.caption')}
							sizes="(max-width: 1000px) 60vw, 28vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>
					<Sticker tone="red" tilt="left" className={styles.sticker}>
						{t('kicker')}
					</Sticker>
					<Starburst className={styles.star} size={62} />
				</Reveal>
			</div>
		</section>
	);
}
