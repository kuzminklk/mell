import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import styles from './VisitCta.module.css';

/** Closing red band: booking bar, Instagram channel and the closing annotation. */
export default async function VisitCta() {
	const t = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const booking = await getTranslations('poster.booking');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');

	const [headWord, tailWord] = splitTitle(common('book'));

	return (
		<section
			id="book"
			className={`band band--red ${styles.section}`}
			aria-labelledby="visit-cta-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{poster('eyebrow')}</p>
					<h2
						id="visit-cta-title"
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
					<p className={`poster-lead ${styles.lead}`}>{common('bookHint')}</p>
					<p className={`smallprint ${styles.hoursNote}`}>{common('hoursNote')}</p>
					<Sticker tone="cream" tilt="left" size="lg" className={styles.sticker}>
						{booking('sticker')}
					</Sticker>
				</div>

				<div className={styles.actions}>
					<CtaBar href={site.phoneHref} tone="paper" className={styles.cta}>
						{t('cta')}
					</CtaBar>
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
					<p className={`annotation ${styles.hand}`}>{poster('note')}</p>
				</div>

				<Starburst variant="spiked" outline className={styles.star} size={220} />
			</div>
		</section>
	);
}

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};
