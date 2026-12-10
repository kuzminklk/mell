import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import NumberChip from '@/components/ui/NumberChip';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow} from '@/components/brand/Doodles';
import styles from './PlayBooking.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

type Step = {num: string; title: string; text: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Booking band: starburst headline, numbered step chain and the single primary CTA bar. */
export default async function PlayBooking() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const booking = await getTranslations('poster.booking');
	const shared = await getTranslations('poster.shared');

	const steps = t.raw('booking.steps') as Step[];
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const bookingSteps = booking.raw('steps') as string[];
	const notes = shared.raw('notes') as string[];

	const [headWord, tailWord] = splitTitle(booking('title'));

	return (
		<section
			id="booking"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="play-booking-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<Starburst variant="spiked" outline className={styles.bigStar} size={520} />
					<p className="label">{labelText(sectionLabels[3] ?? '')}</p>
					<h2
						id="play-booking-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{headWord ? (
							<>
								{headWord} <span className="poster-title--outline">{tailWord}</span>
							</>
						) : (
							tailWord
						)}
					</h2>
					<Sticker tone="red" tilt="left" size="lg" className={styles.headSticker}>
						{booking('sticker')}
					</Sticker>
					<p className={`poster-lead ${styles.lead}`}>{t('booking.lead')}</p>
				</div>

				<ol className={styles.steps}>
					{steps.map((step, index) => (
						<li className={styles.step} key={step.num}>
							<NumberChip n={step.num} tone="red" size="lg" />
							<div className={styles.stepBody}>
								<h3 className="poster-title poster-title--xs">
									{bookingSteps[index]}
								</h3>
								<p className="poster-smallprint">{step.text}</p>
							</div>
							{index < steps.length - 1 ? (
								<DoodleArrow
									variant="hook"
									className={`doodle-paper ${styles.stepArrow}`}
									size={110}
								/>
							) : null}
						</li>
					))}
				</ol>

				<div className={styles.ctaBlock}>
					<div className={styles.ctaMain}>
						<CtaBar href={site.phoneHref} tone="red">
							{t('booking.cta')}
						</CtaBar>
						<p className={`smallprint ${styles.ctaNote}`}>{booking('footerNote')}</p>
					</div>

					<div className={styles.ctaSide}>
						<a href={site.phoneHref} className={`fact ${styles.phone}`}>
							{site.phone}
						</a>
						<p className="annotation">{notes[1]}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
