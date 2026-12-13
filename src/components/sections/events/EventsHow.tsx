import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Stamp from '@/components/brand/Stamp';
import styles from './EventsHow.module.css';

type Step = {num: string; title: string; text: string};
type How = {kicker: string; title: string; steps: Step[]; cta: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Closing paper band: three plain steps to the evening and one oxblood CTA. */
export default async function EventsHow() {
	const t = await getTranslations('eventsPage');
	const poster = await getTranslations('poster.events');
	const booking = await getTranslations('poster.booking');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const visit = await getTranslations('visitPage');

	const how = t.raw('how') as How;
	const sectionLabels = poster.raw('sectionLabels') as string[];

	return (
		<section
			id="how"
			className={`band band--paper band--calm ${styles.section}`}
			aria-labelledby="events-how-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{labelText(sectionLabels[1] ?? '')}</p>
					<h2 id="events-how-title" className={`poster-title ${styles.title}`}>
						{how.title}
					</h2>

					<ol className={styles.steps}>
						{how.steps.map((step) => (
							<li className={styles.step} key={step.num}>
								<span className={`num-chip ${styles.stepNum}`}>{step.num}</span>
								<div className={styles.stepBody}>
									<h3 className="typewriter">{step.title}</h3>
									<p className="smallprint">{step.text}</p>
								</div>
							</li>
						))}
					</ol>
				</div>

				<div className={styles.action}>
					<Stamp tone="ink" className={styles.stamp}>
						{booking('sticker')}
					</Stamp>
					<CtaBar href={site.phoneHref} tone="red" className={styles.cta}>
						{how.cta}
					</CtaBar>
					<a href={site.phoneHref} className={`fact ${styles.phone}`}>
						{site.phone}
					</a>
					<a
						href={site.instagram}
						target="_blank"
						rel="noreferrer"
						className="typewriter"
					>
						{common('instagramCta')}
						<span className="sr-only"> ({a11y('external')})</span>
					</a>
					<p className={`typewriter ${styles.footerNote}`}>{booking('footerNote')}</p>
					<p className={`annotation ${styles.hand}`}>{visit('contacts.phoneNote')}</p>
				</div>
			</div>
		</section>
	);
}
