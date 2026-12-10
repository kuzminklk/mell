import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import NumberChip from '@/components/ui/NumberChip';
import CtaBar from '@/components/ui/CtaBar';
import styles from './BookingSteps.module.css';

type PlayStep = {num: string; title: string; text: string};

/**
 * Red booking band: the "how to book a table" poster with a giant ink starburst
 * behind the headline and a numbered sticker step chain.
 */
export default async function BookingSteps() {
	const booking = await getTranslations('poster.booking');
	const play = await getTranslations('play.booking');
	const shared = await getTranslations('poster.shared');
	const steps = play.raw('steps') as PlayStep[];
	const annotations = shared.raw('annotations') as string[];

	return (
		<section className={`band band--red ${styles.band}`} aria-labelledby="booking-title">
			<div className={styles.starWrap} aria-hidden="true">
				<Starburst className={styles.star} size={620} variant="spiked" />
			</div>

			<div className={`band__inner ${styles.inner}`}>
				<PrintStar size={20} className={styles.spark} />
				<p className={`label ${styles.label}`}>{booking('sticker')}</p>
				<h2 id="booking-title" className={`poster-title poster-title--xl ${styles.title}`}>
					{booking('title')}
				</h2>

				<ol className={styles.steps}>
					{steps.map((step, index) => (
						<li key={step.num} className={styles.step}>
							<NumberChip
								n={String(index + 1).padStart(2, '0')}
								tone="ink"
								size="lg"
								className={styles.chip}
							/>
							<div className={styles.stepBody}>
								<p className={`upsell ${styles.stepTitle}`}>{step.title}</p>
								<p className={`poster-body ${styles.stepText}`}>{step.text}</p>
							</div>
							{index < steps.length - 1 ? (
								<DoodleArrow
									variant="hook"
									className={`doodle-ink ${styles.arrow}`}
									size={74}
								/>
							) : null}
						</li>
					))}
				</ol>

				<div className={styles.foot}>
					<p className={`annotation ${styles.note}`}>{booking('footerNote')}</p>
					<p className={`mono ${styles.extra}`}>{annotations[3]}</p>
				</div>

				<CtaBar href={site.phoneHref} tone="paper" size="bar" arrows="in">
					{shared('ctaBar')}
				</CtaBar>
				<p className={`label ${styles.ctaNote}`}>{shared('ctaBarNote')}</p>
			</div>
		</section>
	);
}
