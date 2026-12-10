import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {GALLERY, HERO} from '@/content/media';
import Photo from '@/components/ui/Photo';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import CtaBar from '@/components/ui/CtaBar';
import Sticker from '@/components/brand/Sticker';
import {stripPrintColon} from './labels';
import styles from './Manifesto.module.css';

/** Ink manifesto band: taped duotone collage beside a huge condensed statement. */
export default async function Manifesto() {
	const t = await getTranslations('home.manifesto');
	const poster = await getTranslations('poster.home');
	const shared = await getTranslations('poster.shared');
	const gallery = await getTranslations('galleryPage');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const notes = shared.raw('notes') as string[];

	return (
		<section className={`band band--ink ${styles.band}`} aria-labelledby="manifesto-title">
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.grid}>
					<div className={styles.visual}>
						<figure className={`paper-frame paper-frame--taped ${styles.frameMain}`}>
							<Photo
								image={HERO.room}
								alt={gallery('items.1.alt')}
								sizes="(max-width: 900px) 62vw, 30vw"
								duotone="halftone"
								className={styles.image}
							/>
						</figure>
						<figure className={`paper-frame paper-frame--red ${styles.frameSmall}`}>
							<Photo
								image={GALLERY[2]}
								alt={gallery('items.2.alt')}
								sizes="(max-width: 900px) 34vw, 16vw"
								duotone="red"
								className={styles.image}
							/>
						</figure>
						<PrintStar size={26} className={`doodle-red ${styles.star}`} />
						<DoodleArrow
							variant="curve"
							size={130}
							className={`doodle-ink ${styles.arrow}`}
						/>
						<Sticker tone="cream" tilt="right" className={styles.sticker}>
							{shared('experienceStickers.0')}
						</Sticker>
					</div>

					<div className={styles.copy}>
						<p className={`label ${styles.label}`}>
							{stripPrintColon(sectionLabels[0])}
						</p>
						<h2
							id="manifesto-title"
							className={`poster-title poster-title--lg ${styles.title}`}
						>
							{t('title')}
						</h2>
						<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
						<blockquote className={styles.quote}>
							<p className={`poster-title poster-title--sm ${styles.quoteText}`}>
								{t('quote')}
							</p>
							<cite className={`label ${styles.quoteSource}`}>
								{t('quoteSource')}
							</cite>
						</blockquote>
					</div>
				</div>

				<p className={`mono ${styles.sideNote}`}>{shared('annotations.0')}</p>

				<div className={styles.bottomRow}>
					<div className={`paper-block smallprint ${styles.strip}`}>
						<p className={`label ${styles.stripHead}`}>{shared('smallPrintHead')}</p>
						<p className={`annotation ${styles.note}`}>{notes[0]}</p>
						<p>{t('note')}</p>
					</div>

					<div className={`paper-block ${styles.callout}`}>
						<PrintStar size={14} className={styles.calloutStar} />
						<p className={`label ${styles.calloutLabel}`}>
							{shared('annotations.0')}
						</p>
						<a href={site.phoneHref} className={`fact ${styles.calloutPhone}`}>
							{site.phone}
						</a>
						<p className={`annotation ${styles.calloutNote}`}>{notes[1]}</p>
						<CtaBar
							href={site.phoneHref}
							tone="ink"
							size="inline"
							arrows="in"
							className={styles.calloutCta}
						>
							{shared('ctaBar')}
						</CtaBar>
					</div>
				</div>
			</div>
		</section>
	);
}
