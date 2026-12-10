import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import {DoodleArrow} from '@/components/brand/Doodles';
import CtaBar from '@/components/ui/CtaBar';
import {stripPrintColon} from './labels';
import styles from './EventsTeaser.module.css';

/** Bright red "occasions" band: giant headline and a sticker set of formats. */
export default async function EventsTeaser() {
	const t = await getTranslations('home.eventsTeaser');
	const poster = await getTranslations('poster.events');
	const homePoster = await getTranslations('poster.home');
	const events = await getTranslations('eventsPage');
	const shared = await getTranslations('poster.shared');
	const stickers = poster.raw('stickers') as string[];
	const sectionLabels = homePoster.raw('sectionLabels') as string[];

	return (
		<section className={`band band--red-loud ${styles.band}`} aria-labelledby="events-title">
			<span className={styles.watermarkClip} aria-hidden="true">
				<span className={`poster-title poster-title--outline ${styles.watermark}`}>
					{shared('eyebrow.0')}
				</span>
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<p className={`label ${styles.label}`}>{stripPrintColon(sectionLabels[4])}</p>
					<h2
						id="events-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{t('title')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
					<Starburst className={styles.star} size={104} variant="spiked" />
				</div>

				<div className={styles.grid}>
					<ul className={styles.stickers}>
						{stickers.map((sticker, index) => (
							<li key={sticker}>
								<Sticker
									tone={index % 2 === 0 ? 'ink' : 'cream'}
									tilt={index % 2 === 0 ? 'left' : 'right'}
									size="lg"
								>
									{sticker}
								</Sticker>
							</li>
						))}
					</ul>

					<div className={styles.visual}>
						<figure className={`paper-frame paper-frame--taped ${styles.figure}`}>
							<Photo
								image={PAGE.eventsTable}
								alt={events('hero.caption')}
								sizes="(max-width: 1000px) 60vw, 24vw"
								className={styles.image}
							/>
						</figure>
						<Sticker tone="red" tilt="left" className={styles.photoSticker}>
							{shared('experienceStickers.0')}
						</Sticker>
						<DoodleArrow
							variant="curve"
							size={110}
							className={`doodle-ink ${styles.arrow}`}
						/>
					</div>
				</div>

				<div className={styles.ctaRow}>
					<CtaBar href={site.phoneHref} tone="ink" size="bar" arrows="in">
						{shared('ctaBar')}
					</CtaBar>
					<div className={styles.ctaSide}>
						<p className={`mono ${styles.note}`}>{poster('note')}</p>
						<Link href="/events" className={`label ${styles.more}`}>
							{t('cta')}
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
