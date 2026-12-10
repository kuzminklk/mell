import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import NumberChip from '@/components/ui/NumberChip';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow} from '@/components/brand/Doodles';
import styles from './EventsHow.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

type Step = {num: string; title: string; text: string};
type How = {kicker: string; title: string; steps: Step[]; cta: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Three-step contact flow printed on the red band, with phone and Instagram channels. */
export default async function EventsHow() {
	const t = await getTranslations('eventsPage');
	const poster = await getTranslations('poster.events');
	const booking = await getTranslations('poster.booking');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const visit = await getTranslations('visitPage');

	const how = t.raw('how') as How;
	const sectionLabels = poster.raw('sectionLabels') as string[];

	const [headWord, tailWord] = splitTitle(how.title);

	return (
		<section
			id="how"
			className={`band band--red ${styles.section}`}
			aria-labelledby="events-how-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<p className="label">{labelText(sectionLabels[1] ?? '')}</p>
					<h2
						id="events-how-title"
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
					<Sticker tone="cream" tilt="right" size="lg" className={styles.headSticker}>
						{booking('sticker')}
					</Sticker>
				</div>

				<ol className={styles.steps}>
					{how.steps.map((step, index) => (
						<li className={styles.step} key={step.num}>
							<NumberChip n={step.num} tone="paper" size="lg" />
							<div className={styles.stepBody}>
								<h3 className="poster-title poster-title--xs">{step.title}</h3>
								<p className="poster-smallprint">{step.text}</p>
							</div>
							{index < how.steps.length - 1 ? (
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
						<CtaBar href={site.phoneHref} tone="paper" className={styles.cta}>
							{how.cta}
						</CtaBar>
						<p className={`smallprint ${styles.footerNote}`}>{booking('footerNote')}</p>
					</div>

					<div className={styles.ctaSide}>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={`btn btn--ink ${styles.instagram}`}
						>
							{common('instagramCta')}
							<span className="sr-only"> ({a11y('external')})</span>
						</a>
						<a href={site.phoneHref} className={`fact ${styles.phone}`}>
							{site.phone}
						</a>
						<p className={`annotation ${styles.hand}`}>{visit('contacts.phoneNote')}</p>
					</div>
				</div>
			</div>
			<Starburst variant="spiked" outline className={styles.star} size={200} />
		</section>
	);
}
