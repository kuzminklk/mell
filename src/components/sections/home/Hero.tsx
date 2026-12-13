import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import BlobWordmark from '@/components/brand/BlobWordmark';
import CtaBar from '@/components/ui/CtaBar';
import styles from './Hero.module.css';

/**
 * v3 print cover: three eyebrow words, a two-line descriptor (one outlined
 * line), the giant monochrome blob wordmark, four label/leader pairs and one
 * black CTA bar. Nothing else: no photography, stars or annotations here.
 */
export default async function Hero() {
	const t = await getTranslations('poster.shared');
	const home = await getTranslations('home.hero');
	const eyebrow = t.raw('eyebrow') as string[];
	const captions = (t.raw('captions') as string[]).slice(0, 4);

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="hero-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.top}>
					<ul className={styles.eyebrow}>
						{eyebrow.map((word) => (
							<li key={word} className="typewriter">
								{word}
							</li>
						))}
					</ul>

					<div className={styles.descriptor}>
						<p className={`poster-title ${styles.descriptorLine}`}>
							{t('kickerLine1')}
						</p>
						<p
							className={`poster-title poster-title--outline ${styles.descriptorLine} ${styles.descriptorOutline}`}
						>
							{t('kickerLine2')}
						</p>
					</div>
				</div>

				<h1 id="hero-title" className={styles.title}>
					<BlobWordmark tone="ink" size="hero" label="MELL" className={styles.blob} />
					<span className="sr-only">{home('tagline')}</span>
				</h1>

				<ul className={styles.labels}>
					{captions.map((caption) => (
						<li key={caption} className={styles.labelPair}>
							<span className={styles.labelRule} aria-hidden="true" />
							<span className="typewriter">{caption}</span>
						</li>
					))}
				</ul>

				<CtaBar href={site.phoneHref} size="bar" arrows="in" className={styles.cta}>
					{t('ctaBar')}
				</CtaBar>
			</div>
		</section>
	);
}
