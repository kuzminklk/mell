import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import Note from '@/components/brand/Note';
import styles from './EventsHow.module.css';

type Step = {num: string; title: string; text: string};
type How = {kicker: string; title: string; steps: Step[]; cta: string};

/** Three-step contact flow on a cream paper band, with phone and Instagram channels. */
export default async function EventsHow() {
	const t = await getTranslations('eventsPage');
	const common = await getTranslations('common');
	const visit = await getTranslations('visitPage');
	const a11y = await getTranslations('a11y');
	const how = t.raw('how') as How;

	return (
		<section
			id="how"
			className={`section surface-paper ${styles.section}`}
			aria-labelledby="events-how-title"
		>
			<div className={`container ${styles.inner}`}>
				<header className={styles.header}>
					<p className="kicker">{how.kicker}</p>
					<h2 id="events-how-title" className="display-title">
						{how.title}
					</h2>
				</header>

				<ol className={styles.steps}>
					{how.steps.map((step) => (
						<li key={step.num} className={styles.step}>
							<span className={styles.num} aria-hidden="true">
								{step.num}
							</span>
							<h3 className={styles.stepTitle}>{step.title}</h3>
							<p className={styles.stepText}>{step.text}</p>
						</li>
					))}
				</ol>

				<div className={styles.cta}>
					<div className={styles.actions}>
						<a href={site.phoneHref} className="btn btn--primary">
							{how.cta}
							<ArrowIcon />
						</a>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className="btn btn--ghost"
						>
							{common('instagramCta')}
							<ArrowIcon />
							<span className="sr-only"> ({a11y('external')})</span>
						</a>
					</div>

					<div className={styles.contact}>
						<a href={site.phoneHref} className={`mono ${styles.phone}`}>
							{site.phone}
						</a>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={`mono ${styles.handle}`}
						>
							{site.instagramHandle}
							<span className="sr-only"> ({a11y('external')})</span>
						</a>
					</div>

					<Note tone="muted" rotate="left" className={styles.note}>
						{visit('contacts.phoneNote')}
					</Note>
				</div>
			</div>
			<Starburst className={styles.star} size={62} />
		</section>
	);
}
