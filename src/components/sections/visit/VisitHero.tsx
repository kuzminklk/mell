import {getTranslations} from 'next-intl/server';
import {GALLERY, PAGE} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import styles from './VisitHero.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

type GalleryItem = {alt: string; caption: string};

/** Poster hero for /visit: giant address/phone/hours facts beside the venue print. */
export default async function VisitHero() {
	const t = await getTranslations('visitPage');
	const poster = await getTranslations('poster.visit');
	const shared = await getTranslations('poster.shared');
	const common = await getTranslations('common');
	const galleryPage = await getTranslations('galleryPage');

	const items = galleryPage.raw('items') as GalleryItem[];
	const eyebrow = shared.raw('eyebrow') as string[];
	const giantLabels = shared.raw('giantLabels') as string[];
	const ticker = shared.raw('ticker') as string[];
	const columns = poster.raw('columns') as string[];

	const [titleHead, titleTail] = splitTitle(t('hero.title'));

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="visit-title">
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
						id="visit-title"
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
								image={PAGE.visitEntrance}
								alt={t('address.note')}
								sizes="(max-width: 900px) 88vw, 32vw"
								print
								priority
							/>
							<figcaption className="paper-frame__caption annotation">
								{t('address.note')}
							</figcaption>
						</figure>
						<figure className={`paper-frame paper-frame--red ${styles.shotB}`}>
							<Photo
								image={GALLERY[9]}
								alt={items[9]?.alt ?? ''}
								sizes="(max-width: 900px) 42vw, 14vw"
								print
							/>
						</figure>

						<ul className={styles.stickers}>
							{columns.map((label, index) => (
								<li key={label}>
									<Sticker
										tone={index === 2 ? 'red' : 'cream'}
										tilt={index % 2 === 0 ? 'left' : 'right'}
									>
										{label}
									</Sticker>
								</li>
							))}
						</ul>

						<Starburst variant="spiked" className={styles.star} size={170} />
					</div>
				</div>

				<div className={styles.factRow}>
					<div className={styles.fact}>
						<span className="label">{giantLabels[3]}</span>
						<p className={`fact ${styles.factValue}`}>{site.addressLine}</p>
					</div>
					<div className={styles.fact}>
						<span className="label">{giantLabels[2]}</span>
						<a href={site.phoneHref} className={`fact ${styles.factValue}`}>
							{site.phone}
						</a>
					</div>
					<div className={styles.fact}>
						<span className="label">{giantLabels[1]}</span>
						<p className={`fact ${styles.factValue}`}>{common('openFrom')}</p>
					</div>
				</div>
			</div>

			<Ticker items={ticker} tone="ink" className={styles.ticker} />
		</section>
	);
}
