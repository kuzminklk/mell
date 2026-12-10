import {getTranslations} from 'next-intl/server';
import {GALLERY, PAGE} from '@/content/media';
import {site} from '@/lib/site';
import Photo from '@/components/ui/Photo';
import CtaBar from '@/components/ui/CtaBar';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import {DoodleArrow, PrintStar} from '@/components/brand/Doodles';
import styles from './PlayHero.module.css';

type GalleryItem = {alt: string; caption: string};

/** Drops the printed colon so `.label` can rebuild the `: LABEL` device. */
const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

/** Poster hero for /play: small print, giant condensed title, duotone collage and a CTA bar. */
export default async function PlayHero() {
	const t = await getTranslations('play');
	const poster = await getTranslations('poster.play');
	const shared = await getTranslations('poster.shared');
	const common = await getTranslations('common');
	const galleryPage = await getTranslations('galleryPage');

	const items = galleryPage.raw('items') as GalleryItem[];
	const eyebrow = shared.raw('eyebrow') as string[];
	const annotations = shared.raw('annotations') as string[];
	const giantLabels = shared.raw('giantLabels') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];
	const ticker = shared.raw('ticker') as string[];

	const facts = [
		{label: giantLabels[1] ?? '', value: common('openFrom')},
		{label: giantLabels[2] ?? '', value: site.phone, href: site.phoneHref},
		{label: giantLabels[3] ?? '', value: site.street},
	];

	const [titleHead, titleTail] = splitTitle(t('hero.title'));

	return (
		<section className={`band band--paper ${styles.hero}`} aria-labelledby="play-title">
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
					<h1 id="play-title" className={`poster-title poster-title--xl ${styles.title}`}>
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

						<ul className={styles.annotations}>
							{[annotations[0], annotations[1], annotations[2]].map((note) =>
								note ? (
									<li key={note} className={styles.annotationItem}>
										<span className="label">{labelText(note)}</span>
									</li>
								) : null,
							)}
						</ul>

						<BlobWordmark
							size="accent"
							tone="outline"
							decorative
							labels={false}
							className={styles.blobStamp}
						/>
						<DoodleArrow
							variant="loop"
							className={`doodle-red ${styles.arrow}`}
							size={148}
						/>
					</div>

					<div className={styles.collage}>
						<figure className={`paper-frame paper-frame--taped ${styles.shotA}`}>
							<Photo
								image={PAGE.playBilliard}
								alt={t('hero.caption')}
								sizes="(max-width: 900px) 88vw, 34vw"
								duotone="red"
								print
								priority
							/>
							<figcaption className="paper-frame__caption annotation">
								{t('hero.caption')}
							</figcaption>
						</figure>

						<figure className={`paper-frame ${styles.shotB}`}>
							<Photo
								image={GALLERY[0]}
								alt={items[0]?.alt ?? ''}
								sizes="(max-width: 900px) 44vw, 17vw"
								duotone="halftone"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[0]?.caption}
							</figcaption>
						</figure>

						<figure className={`paper-frame paper-frame--small ${styles.shotC}`}>
							<Photo
								image={PAGE.playPs5}
								alt={items[8]?.alt ?? ''}
								sizes="(max-width: 900px) 36vw, 13vw"
								duotone="cream"
								print
							/>
						</figure>

						<Sticker tone="cream" tilt="right" size="lg" className={styles.stickerA}>
							{experienceStickers[0]}
						</Sticker>
						<Sticker tone="red" tilt="left" className={styles.stickerB}>
							{experienceStickers[1]}
						</Sticker>
						<Starburst variant="spiked" className={styles.star} size={190} />
					</div>
				</div>

				<div className={styles.factRow}>
					{facts.map((fact) => (
						<div className={styles.fact} key={fact.label}>
							<span className="label">{fact.label}</span>
							{fact.href ? (
								<a href={fact.href} className={`fact ${styles.factValue}`}>
									{fact.value}
								</a>
							) : (
								<p className={`fact ${styles.factValue}`}>{fact.value}</p>
							)}
						</div>
					))}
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
