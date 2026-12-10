import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {HERO} from '@/content/media';
import BlobWordmark from '@/components/brand/BlobWordmark';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import Sticker from '@/components/brand/Sticker';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import styles from './Hero.module.css';

/**
 * Poster hero: eyebrow rows, oversized blobby MELL wordmark with a duotone
 * collage pinned around it, leader captions, giant venue facts and the black
 * booking bar — the printed cover of the whole site.
 */
export default async function Hero() {
	const t = await getTranslations('poster.shared');
	const homePoster = await getTranslations('poster.home');
	const hero = await getTranslations('home.hero');
	const common = await getTranslations('common');
	const gallery = await getTranslations('galleryPage');

	const eyebrow = t.raw('eyebrow') as string[];
	const captions = t.raw('captions') as string[];
	const giantLabels = t.raw('giantLabels') as string[];

	const facts = [
		`${site.geo.lat.toFixed(2)}° / ${site.geo.lon.toFixed(2)}°`,
		common('openFrom'),
		site.phone,
		site.street,
	];

	return (
		<section className={styles.hero} aria-labelledby="hero-title">
			<div className={styles.heroInner}>
				<div className={styles.topRow}>
					<p className={`label ${styles.eyebrowNote}`}>{homePoster('eyebrow')}</p>
					<ul className={styles.eyebrow}>
						{eyebrow.map((word) => (
							<li key={word} className={styles.eyebrowWord}>
								<span>{word}</span>
							</li>
						))}
					</ul>
					<div className={styles.kicker}>
						<p className={`poster-title poster-title--sm ${styles.kickerLine}`}>
							{t('kickerLine1')}
						</p>
						<p
							className={`poster-title poster-title--sm ${styles.kickerLine} ${styles.kickerIndent}`}
						>
							{t('kickerLine2')}
						</p>
						<DoodleArrow
							variant="loop"
							className={`doodle-ink ${styles.kickerArrow}`}
							size={92}
						/>
					</div>
				</div>

				<div className={styles.wordmarkRow}>
					<figure
						className={`paper-frame paper-frame--red paper-frame--taped ${styles.photoLeft}`}
					>
						<Photo
							image={HERO.room}
							alt={gallery('items.1.alt')}
							sizes="(max-width: 900px) 34vw, 15vw"
							duotone="halftone"
							className={styles.photoImage}
						/>
					</figure>

					<h1 id="hero-title" className={styles.title}>
						<BlobWordmark tone="ink" size="hero" label="MELL" className={styles.blob} />
						<span className="sr-only">{hero('tagline')}</span>
					</h1>

					<figure className={`paper-frame ${styles.photoRight}`}>
						<Photo
							image={HERO.controller}
							alt={gallery('items.8.alt')}
							sizes="(max-width: 900px) 38vw, 16vw"
							duotone="cream"
							className={styles.photoImage}
						/>
						<Sticker tone="red" tilt="right" size="sm" className={styles.photoSticker}>
							PS5
						</Sticker>
					</figure>

					<figure className={`paper-frame paper-frame--flat ${styles.photoBarista}`}>
						<Photo
							image={HERO.barista}
							alt={gallery('items.2.alt')}
							sizes="(max-width: 900px) 26vw, 10vw"
							duotone="halftone"
							className={styles.photoImage}
						/>
					</figure>

					<PrintStar size={22} className={`doodle-ink ${styles.starTop}`} />
				</div>

				<ul className={styles.captions}>
					{captions.map((caption) => (
						<li key={caption} className={styles.caption}>
							<span className="label">{caption}</span>
							<span className={`leader ${styles.captionLeader}`} aria-hidden="true" />
						</li>
					))}
				</ul>

				<p className={`annotation ${styles.note}`}>{t('notes.0')}</p>

				<div className={styles.facts}>
					{giantLabels.map((label, index) => (
						<div key={label} className={styles.fact}>
							<span className={`label ${styles.factLabel}`}>{label}</span>
							<span className={`fact ${styles.factValue}`}>{facts[index]}</span>
						</div>
					))}
				</div>

				<div className={styles.ctaRow}>
					<CtaBar href={site.phoneHref} size="bar" arrows="in" className={styles.cta}>
						{t('ctaBar')}
					</CtaBar>
					<p className={`label ${styles.ctaNote}`}>{t('ctaBarNote')}</p>
				</div>

				<p className={`label ${styles.smallPrint}`}>{t('smallPrintHead')}</p>

				<Sticker tone="red" tilt="right" className={styles.crossSticker}>
					{hero('scroll')}
				</Sticker>
			</div>
		</section>
	);
}
