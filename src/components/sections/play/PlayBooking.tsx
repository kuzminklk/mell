import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import Note from '@/components/brand/Note';
import styles from './PlayBooking.module.css';

type Step = {num: string; title: string; text: string};

/** Booking block: three-step phone flow, the primary call-to-action and a handwritten hint. */
export default async function PlayBooking() {
	const t = await getTranslations('play');
	const common = await getTranslations('common');
	const steps = t.raw('booking.steps') as Step[];

	return (
		<section
			id="booking"
			className={`section ${styles.section}`}
			aria-labelledby="play-booking-title"
		>
			<div className={`container ${styles.inner}`}>
				<div className={styles.head}>
					<div className={styles.intro}>
						<p className="kicker">{t('booking.kicker')}</p>
						<h2 id="play-booking-title" className="display-title">
							{t('booking.title')}
						</h2>
						<p className={`lead ${styles.lead}`}>{t('booking.lead')}</p>
					</div>

					<div className={styles.cta}>
						<a href={site.phoneHref} className={`btn btn--primary ${styles.button}`}>
							{t('booking.cta')}
							<ArrowIcon />
						</a>
						<a href={site.phoneHref} className={`mono ${styles.phone}`}>
							{site.phone}
						</a>
						<Note tone="gold" rotate="right" className={styles.hint}>
							{common('bookHint')}
						</Note>
					</div>
				</div>

				<ol className={styles.steps}>
					{steps.map((step) => (
						<li key={step.num} className={styles.step}>
							<span className={styles.stepNum} aria-hidden="true">
								{step.num}
							</span>
							<h3 className={styles.stepTitle}>{step.title}</h3>
							<p className={styles.stepText}>{step.text}</p>
						</li>
					))}
				</ol>
			</div>
			<Starburst className={styles.star} size={110} />
		</section>
	);
}
