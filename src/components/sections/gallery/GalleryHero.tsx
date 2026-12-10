import {getTranslations} from 'next-intl/server';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import styles from './GalleryHero.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

type GalleryItem = {alt: string; caption: string};

/** Poster hero for /gallery: giant title, duotone contact strip and Instagram annotation. */
export default async function GalleryHero() {
	const t = await getTranslations('galleryPage');
	const poster = await getTranslations('poster.gallery');
	const shared = await getTranslations('poster.shared');

	const items = t.raw('items') as GalleryItem[];
	const eyebrow = shared.raw('eyebrow') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const ticker = shared.raw('ticker') as string[];

	const [titleHead, titleTail] = splitTitle(t('hero.title'));

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="gallery-title">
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

				<h1 id="gallery-title" className={`poster-title poster-title--xl ${styles.title}`}>
					{titleHead ? (
						<>
							{titleHead} <span className="poster-title--outline">{titleTail}</span>
						</>
					) : (
						titleTail
					)}
				</h1>

				<div className={styles.leadRow}>
					<p className={`poster-lead ${styles.lead}`}>{t('hero.lead')}</p>
					<div className={styles.stat}>
						<span className="label">{poster('counter')}</span>
						<p className={`fact ${styles.statValue}`}>{t('hero.kicker')}</p>
					</div>
				</div>

				<div className={styles.collage}>
					<figure className={`paper-frame paper-frame--taped ${styles.shotA}`}>
						<Photo
							image={GALLERY[0]}
							alt={items[0]?.alt ?? ''}
							sizes="(max-width: 900px) 60vw, 24vw"
							duotone="red"
							print
							priority
						/>
						<figcaption className="paper-frame__caption annotation">
							{items[0]?.caption}
						</figcaption>
					</figure>

					<figure className={`paper-frame paper-frame--small ${styles.shotB}`}>
						<Photo
							image={GALLERY[10]}
							alt={items[10]?.alt ?? ''}
							sizes="(max-width: 900px) 42vw, 16vw"
							duotone="cream"
							print
						/>
					</figure>

					<figure className={`paper-frame paper-frame--red ${styles.shotC}`}>
						<Photo
							image={GALLERY[3]}
							alt={items[3]?.alt ?? ''}
							sizes="(max-width: 900px) 40vw, 15vw"
							duotone="halftone"
							print
						/>
						<figcaption className="paper-frame__caption annotation">
							{items[3]?.caption}
						</figcaption>
					</figure>

					<figure className={`paper-frame paper-frame--small ${styles.shotD}`}>
						<Photo
							image={GALLERY[5]}
							alt={items[5]?.alt ?? ''}
							sizes="(max-width: 900px) 34vw, 12vw"
							print
						/>
					</figure>

					<Sticker tone="cream" tilt="left" size="lg" className={styles.stickerA}>
						{experienceStickers[0]}
					</Sticker>
					<Sticker tone="red" tilt="right" className={styles.stickerB}>
						{experienceStickers[3]}
					</Sticker>
					<Starburst variant="spiked" className={styles.star} size={170} />

					<p className={`annotation ${styles.note}`}>
						{poster('note')}
						<DoodleArrow
							variant="loop"
							className={`doodle-ink ${styles.noteArrow}`}
							size={130}
						/>
					</p>

					<BlobWordmark
						size="accent"
						tone="outline"
						decorative
						labels={false}
						className={styles.blobStamp}
					/>
				</div>
			</div>

			<Ticker items={ticker} tone="ink" className={styles.ticker} />
		</section>
	);
}
