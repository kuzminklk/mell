import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import styles from './EventsHero.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

type GalleryItem = {alt: string; caption: string};

/** Poster hero for /events: occasion stickers, celebration prints and the date annotation. */
export default async function EventsHero() {
	const t = await getTranslations('eventsPage');
	const poster = await getTranslations('poster.events');
	const shared = await getTranslations('poster.shared');
	const common = await getTranslations('common');
	const galleryPage = await getTranslations('galleryPage');

	const items = galleryPage.raw('items') as GalleryItem[];
	const eyebrow = shared.raw('eyebrow') as string[];
	const giantLabels = shared.raw('giantLabels') as string[];
	const ticker = shared.raw('ticker') as string[];
	const occasionStickers = poster.raw('stickers') as string[];

	const [titleHead, titleTail] = splitTitle(t('hero.title'));

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="events-title">
			<div className={styles.topStrip}>
				<div className="band__inner">
					<div className={styles.topStripInner}>
						<p className={`smallprint ${styles.topStripWords}`}>
							{shared('smallPrintHead')}
						</p>
						<p className="label">{poster('eyebrow')}</p>
					</div>
				</div>
			</div>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.eyebrowRow} aria-hidden="true">
					{eyebrow.map((word) => (
						<span className={styles.eyebrowWord} key={word}>
							{word}
							<PrintStar className={styles.eyebrowStar} size={16} />
						</span>
					))}
				</div>

				<div className={styles.titleBlock}>
					<p className="label">{shared('kickerLine1')}</p>
					<h1
						id="events-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{titleHead ? (
							<>
								{titleHead}{' '}
								<span className="poster-title--outline">{titleTail}</span>
							</>
						) : (
							titleTail
						)}
					</h1>
					<p className="label">{shared('kickerLine2')}</p>
				</div>

				<div className={styles.grid}>
					<div className={styles.copy}>
						<p className={`poster-lead ${styles.lead}`}>{t('hero.lead')}</p>

						<ul className={styles.stickers}>
							{occasionStickers.map((label, index) => (
								<li key={label}>
									<Sticker
										tone={index === 1 ? 'red' : index === 2 ? 'ink' : 'cream'}
										tilt={index % 2 === 0 ? 'left' : 'right'}
										size="lg"
									>
										{label}
									</Sticker>
								</li>
							))}
						</ul>

						<div className={styles.noteWrap}>
							<p className="annotation">{poster('note')}</p>
							<DoodleArrow
								variant="loop"
								className={`doodle-red ${styles.arrow}`}
								size={130}
							/>
						</div>

						<BlobWordmark
							size="accent"
							tone="outline"
							decorative
							labels={false}
							className={styles.blobStamp}
						/>
					</div>

					<div className={styles.collage}>
						<figure className={`paper-frame paper-frame--taped ${styles.shotA}`}>
							<Photo
								image={GALLERY[11]}
								alt={items[11]?.alt ?? ''}
								sizes="(max-width: 900px) 86vw, 30vw"
								duotone="halftone"
								print
								priority
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[11]?.caption}
							</figcaption>
						</figure>
						<figure className={`paper-frame ${styles.shotB}`}>
							<Photo
								image={GALLERY[2]}
								alt={items[2]?.alt ?? ''}
								sizes="(max-width: 900px) 44vw, 15vw"
								duotone="cream"
								print
							/>
						</figure>
						<figure className={`paper-frame paper-frame--small ${styles.shotC}`}>
							<Photo
								image={GALLERY[1]}
								alt={items[1]?.alt ?? ''}
								sizes="(max-width: 900px) 34vw, 12vw"
								print
							/>
						</figure>
						<Starburst variant="spiked" className={styles.star} size={180} />
					</div>
				</div>

				<div className={styles.factRow}>
					<div className={styles.fact}>
						<span className="label">{giantLabels[1]}</span>
						<p className={`fact ${styles.factValue}`}>{common('openFrom')}</p>
					</div>
					<div className={styles.fact}>
						<span className="label">{giantLabels[2]}</span>
						<a href={site.phoneHref} className={`fact ${styles.factValue}`}>
							{site.phone}
						</a>
					</div>
					<div className={styles.fact}>
						<span className="label">{giantLabels[3]}</span>
						<p className={`fact ${styles.factValue}`}>{site.street}</p>
					</div>
				</div>

				<CtaBar href={site.phoneHref} className={styles.cta}>
					{shared('ctaBar')}
				</CtaBar>
				<p className={`smallprint ${styles.ctaNote}`}>{shared('ctaBarNote')}</p>
			</div>

			<Ticker items={ticker} tone="ink" className={styles.ticker} />
		</section>
	);
}
