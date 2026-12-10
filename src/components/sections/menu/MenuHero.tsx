import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import styles from './MenuHero.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

/** Poster hero for /menu: giant title, food prints and the honest price annotation. */
export default async function MenuHero() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const shared = await getTranslations('poster.shared');
	const common = await getTranslations('common');
	const galleryPage = await getTranslations('galleryPage');

	type GalleryItem = {alt: string; caption: string};
	const items = galleryPage.raw('items') as GalleryItem[];
	const eyebrow = shared.raw('eyebrow') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const giantLabels = shared.raw('giantLabels') as string[];
	const ticker = shared.raw('ticker') as string[];

	const [titleHead, titleTail] = splitTitle(t('hero.title'));

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="menu-title">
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
					<h1 id="menu-title" className={`poster-title poster-title--xl ${styles.title}`}>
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
							<p className="annotation">{t('hero.caption')}</p>
							<DoodleArrow
								variant="loop"
								className={`doodle-red ${styles.arrow}`}
								size={140}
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
								image={PAGE.menuPasta}
								alt={items[4]?.alt ?? ''}
								sizes="(max-width: 900px) 62vw, 26vw"
								print
								priority
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[4]?.caption}
							</figcaption>
						</figure>
						<figure className={`paper-frame paper-frame--small ${styles.shotB}`}>
							<Photo
								image={PAGE.menuBurger}
								alt={items[5]?.alt ?? ''}
								sizes="(max-width: 900px) 44vw, 16vw"
								print
							/>
						</figure>
						<figure className={`paper-frame ${styles.shotC}`}>
							<Photo
								image={PAGE.menuDrink}
								alt={items[7]?.alt ?? ''}
								sizes="(max-width: 900px) 36vw, 13vw"
								print
							/>
						</figure>
						<figure className={`paper-frame paper-frame--small ${styles.shotD}`}>
							<Photo
								image={PAGE.menuDessert}
								alt={items[6]?.alt ?? ''}
								sizes="(max-width: 900px) 34vw, 12vw"
								print
							/>
						</figure>

						<Sticker tone="cream" tilt="left" size="lg" className={styles.stickerA}>
							{experienceStickers[3]}
						</Sticker>
						<Sticker tone="red" tilt="right" className={styles.stickerB}>
							{labelText(poster('note'))}
						</Sticker>
						<Starburst variant="spiked" className={styles.star} size={170} />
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
					{t('cta')}
				</CtaBar>
			</div>

			<Ticker items={ticker} tone="ink" className={styles.ticker} />
		</section>
	);
}
