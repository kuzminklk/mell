import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Stamp from '@/components/brand/Stamp';
import styles from './VisitCta.module.css';

/** Closing paper band: booking CTA bar plus the page's single oxblood stamp. */
export default async function VisitCta() {
	const booking = await getTranslations('poster.booking');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');

	return (
		<section
			id="book"
			className={`band band--paper band--calm ${styles.section}`}
			aria-labelledby="visit-cta-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<h2 id="visit-cta-title" className={`poster-title ${styles.title}`}>
						{common('book')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{common('bookHint')}</p>
				</div>

				<div className={styles.action}>
					<Stamp tone="red" solid className={styles.stamp}>
						{booking('sticker')}
					</Stamp>
					<CtaBar href={site.phoneHref} className={styles.cta}>
						{common('callToBook')}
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
				</div>
			</div>
		</section>
	);
}
