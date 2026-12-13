import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Stamp from '@/components/brand/Stamp';
import styles from './PlayCta.module.css';

type Step = {num: string; title: string; text: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Calm closing band: three plain booking steps, one stamp and the single oxblood CTA. */
export default async function PlayCta() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const booking = await getTranslations('poster.booking');

	const steps = t.raw('booking.steps') as Step[];
	const sectionLabels = poster.raw('sectionLabels') as string[];

	return (
		<section
			id="booking"
			className={`band band--paper band--calm ${styles.section}`}
			aria-labelledby="play-booking-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{labelText(sectionLabels[3] ?? '')}</p>
					<h2 id="play-booking-title" className={`poster-title ${styles.title}`}>
						{booking('title')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('booking.lead')}</p>

					<ol className={styles.steps}>
						{steps.map((step) => (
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
						{t('booking.cta')}
					</CtaBar>
					<a href={site.phoneHref} className={`fact ${styles.phone}`}>
						{site.phone}
					</a>
					<p className={`typewriter ${styles.footerNote}`}>{booking('footerNote')}</p>
				</div>
			</div>
		</section>
	);
}
