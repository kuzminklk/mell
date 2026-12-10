import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {HERO} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Marquee from '@/components/ui/Marquee';
import Starburst from '@/components/brand/Starburst';
import MellWordmark from '@/components/brand/MellWordmark';
import Sticker from '@/components/brand/Sticker';
import Note from '@/components/brand/Note';
import styles from './Hero.module.css';

/**
 * Home hero — the loudest statement of the site: an oversized, misregistered
 * MELL wordmark, handwritten tagline, booking action and a collage of real
 * venue photography pinned with tape, stickers and starbursts.
 */
export default async function Hero() {
	const t = await getTranslations('home.hero');
	const common = await getTranslations('common');
	const gallery = await getTranslations('galleryPage');
	const marquee = t.raw('marquee') as string[];

	return (
		<section className={styles.hero} aria-labelledby="hero-title">
			<div className={`container ${styles.top}`}>
				<p className="kicker">{t('kicker')}</p>
				<p className={`mono ${styles.status}`}>
					<span className="live-dot" aria-hidden="true" />
					{common('city')} · {common('openFrom')}
				</p>
			</div>

			<div className={`container ${styles.wordmarkRow}`}>
				<h1 id="hero-title" className={styles.title}>
					<span className={styles.stack} data-text={t('wordmark')}>
						<MellWordmark size="hero" className={styles.wordmark} />
					</span>{' '}
					<span className="sr-only">— {t('tagline')}</span>
				</h1>
				<Starburst className={styles.star} size={112} variant="sparkle" />
				<Sticker tone="red" tilt="left" className={styles.scrollSticker}>
					{t('scroll')}
				</Sticker>
			</div>

			<div className={`container ${styles.grid}`}>
				<div className={styles.copy}>
					<Note tone="gold" rotate="left" className={styles.tagline}>
						{t('tagline')}
					</Note>
					<p className={styles.lead}>{t('lead')}</p>
					<div className={styles.actions}>
						<a href={site.phoneHref} className="btn btn--primary btn--large">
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
						<span className={styles.tape} aria-hidden="true" />
						<span className={styles.mainMedia}>
							<Photo
								image={HERO.billiard}
								alt={gallery('items.0.alt')}
								sizes="(max-width: 900px) 62vw, 24vw"
								priority
								tone="warm"
								className={styles.image}
							/>
						</span>
					</figure>

					<figure className={styles.shotBarista}>
						<span className={styles.tapeSmall} aria-hidden="true" />
						<Photo
							image={HERO.barista}
							alt={gallery('items.2.alt')}
							sizes="(max-width: 900px) 34vw, 14vw"
							tone="mono"
							className={styles.image}
						/>
					</figure>

					<figure className={styles.shotController}>
						<Photo
							image={HERO.controller}
							alt={gallery('items.8.alt')}
							sizes="(max-width: 900px) 40vw, 17vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>

					<Starburst className={styles.starSmall} size={54} />
					<Note tone="muted" rotate="left" className={styles.caption}>
						{t('caption')}
					</Note>
				</div>
			</div>

			<Marquee items={marquee} className={styles.marquee} />
		</section>
	);
}
