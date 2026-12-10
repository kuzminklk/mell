import {getTranslations} from 'next-intl/server';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import Tape from '@/components/brand/Tape';
import styles from './Manifesto.module.css';

/**
 * Manifesto — the venue's voice as a torn cream-paper panel: a handwritten
 * quote from the venue's Instagram pinned onto the ink-black room.
 */
export default async function Manifesto() {
	const t = await getTranslations('home.manifesto');

	return (
		<section className={`section--raised ${styles.section}`} aria-labelledby="manifesto-title">
			<div className={`container ${styles.grid}`}>
				<div className={styles.copy}>
					<SectionHeading
						kicker={t('kicker')}
						title={t('title')}
						lead={t('lead')}
						id="manifesto-title"
						titleClassName={styles.title}
						className={styles.heading}
					/>
					<p className={`mono ${styles.note}`}>{t('note')}</p>
				</div>

				<Reveal variant="rise" className={styles.paperWrap}>
					<blockquote className={`panel panel--paper surface-paper ${styles.paper}`}>
						<Tape tone="gold" tilt="left" decorative className={styles.tapeLeft}>
							MELL
						</Tape>
						<Tape tone="gold" tilt="right" decorative className={styles.tapeRight}>
							lounge bar
						</Tape>
						<p className={`quote quote--hand ${styles.quote}`}>{t('quote')}</p>
						<cite className={styles.source}>{t('quoteSource')}</cite>
						<Starburst className={styles.star} size={74} />
					</blockquote>
				</Reveal>
			</div>
		</section>
	);
}
