import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Note from '@/components/brand/Note';
import Starburst from '@/components/brand/Starburst';
import styles from './VisitBooking.module.css';

/** Closing booking strip on cream paper — the single primary call-to-action of /visit. */
export default async function VisitBooking() {
	const t = await getTranslations('visitPage');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');

	return (
		<section
			id="book"
			className={`section surface-paper ${styles.section}`}
			aria-labelledby="visit-book-title"
		>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{common('bookShort')}</p>
					<h2 id="visit-book-title" className="display-title">
						{common('book')}
					</h2>
					<p className={`lead ${styles.lead}`}>{common('bookHint')}</p>
					<Note tone="muted" rotate="left" className={styles.note}>
						{common('hoursNote')}
					</Note>
				</div>

				<div className={styles.actions}>
					<a href={site.phoneHref} className="btn btn--primary btn--large">
						{t('cta')}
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
					<div className={styles.channels}>
						<a href={site.phoneHref} className={`mono ${styles.channel}`}>
							{site.phone}
						</a>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={`mono ${styles.channel}`}
						>
							{site.instagramHandle}
							<span className="sr-only"> ({a11y('external')})</span>
						</a>
					</div>
				</div>
			</div>
			<Starburst className={styles.star} size={78} variant="sparkle" />
		</section>
	);
}
