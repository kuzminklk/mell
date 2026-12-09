import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {HERO} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import styles from './Hero.module.css';

/** Home hero: oversized MELL wordmark, booking CTA and a collage of venue photography. */
export default async function Hero() {
	const t = await getTranslations('home.hero');
	const marquee = t.raw('marquee') as string[];

	return (
		<section className={styles.hero}>
			<div className={`container ${styles.grid}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('kicker')}</p>
					<h1 className={styles.title}>
						<span className={styles.wordmark}>{t('wordmark')}</span>
						<span className="sr-only">— {t('tagline')}</span>
					</h1>
					<p className={styles.tagline}>{t('tagline')}</p>
					<p className={styles.lead}>{t('lead')}</p>
					<div className={styles.actions}>
						<a href={site.phoneHref} className="btn btn--primary">
							{t('book')}
							<ArrowIcon />
						</a>
						<a href="#experiences" className="btn btn--ghost">
							{t('explore')}
						</a>
					</div>
				</div>

				<div className={styles.collage}>
					<figure className={styles.shotMain}>
						<Photo
							image={HERO.room}
							alt={t('caption')}
							sizes="(max-width: 900px) 70vw, 28vw"
							priority
						/>
					</figure>
					<figure className={styles.shotSmall}>
						<Photo
							image={HERO.billiard}
							alt={t('caption')}
							sizes="(max-width: 900px) 40vw, 16vw"
						/>
					</figure>
					<Starburst className={styles.star} size={92} />
					<span className={`sticker ${styles.sticker}`}>{t('scroll')}</span>
				</div>
			</div>

			<div className={`marquee ${styles.marquee}`} aria-hidden="true">
				<div className="marquee__track">
					{[...marquee, ...marquee].map((item, index) => (
						<span className="marquee__item" key={`${item}-${index}`}>
							{item}
						</span>
					))}
				</div>
			</div>
		</section>
	);
}
