import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {GALLERY, type ImageAsset} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import {PrintStar} from '@/components/brand/Doodles';
import {stripPrintColon} from './labels';
import styles from './Experiences.module.css';

type ExperienceItem = {
	num: string;
	title: string;
	text: string;
	tag: string;
};

type ExperienceVisual = {
	image: ImageAsset;
	alt: string;
	duotone: 'red' | 'cream' | 'halftone';
};

/** Paper band: four numbered experience posters with red numerals and sticker labels. */
export default async function Experiences() {
	const t = await getTranslations('home.experiences');
	const poster = await getTranslations('poster.home');
	const shared = await getTranslations('poster.shared');
	const gallery = await getTranslations('galleryPage');
	const items = t.raw('items') as ExperienceItem[];
	const stickers = shared.raw('experienceStickers') as string[];
	const annotations = shared.raw('annotations') as string[];
	const sectionLabels = poster.raw('sectionLabels') as string[];

	const visuals: ExperienceVisual[] = [
		{image: GALLERY[0], alt: gallery('items.0.alt'), duotone: 'red'},
		{image: GALLERY[8], alt: gallery('items.8.alt'), duotone: 'cream'},
		{image: GALLERY[11], alt: gallery('items.11.alt'), duotone: 'halftone'},
		{image: GALLERY[10], alt: gallery('items.10.alt'), duotone: 'red'},
	];

	return (
		<section
			id="experiences"
			className={`band band--paper ${styles.band}`}
			aria-labelledby="experiences-title"
		>
			<span className={styles.watermarkClip} aria-hidden="true">
				<span className={`poster-title poster-title--outline ${styles.watermark}`}>
					{t('kicker')}
				</span>
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						kicker={stripPrintColon(sectionLabels[1])}
						title={t('title')}
						lead={t('lead')}
						align="split"
						id="experiences-title"
						ghost
						titleClassName={styles.title}
						aside={
							<Link href="/play" className="cta-bar cta-bar--sm">
								<span className="cta-bar__arrow" aria-hidden="true">
									→
								</span>
								<span className="cta-bar__label">{t('cta')}</span>
								<span className="cta-bar__arrow" aria-hidden="true">
									←
								</span>
							</Link>
						}
					/>
					<Starburst className={styles.headStar} size={96} variant="spiked" />
					<PrintStar size={16} className={styles.headPrintStar} />
				</div>

				<div className={styles.grid}>
					{items.map((item, index) => {
						const visual = visuals[index] ?? visuals[0];
						return (
							<article
								key={item.num}
								className={styles.card}
								data-flip={index % 2 === 1 ? 'true' : 'false'}
							>
								<span
									className={`numeral numeral--red ${styles.num}`}
									aria-hidden="true"
								>
									{item.num}
								</span>
								<figure
									className={`paper-frame ${
										index % 2 === 0 ? 'paper-frame--taped' : 'paper-frame--red'
									} ${styles.figure}`}
								>
									<Photo
										image={visual.image}
										alt={visual.alt}
										sizes="(max-width: 700px) 60vw, (max-width: 1100px) 40vw, 22vw"
										duotone={visual.duotone}
										className={styles.image}
									/>
									<Sticker
										tone="ink"
										tilt={index % 2 === 0 ? 'left' : 'right'}
										size="sm"
										className={styles.figureSticker}
									>
										{stickers[index] ?? item.title}
									</Sticker>
								</figure>
								<div className={styles.body}>
									<h3
										className={`poster-title poster-title--sm ${styles.cardTitle}`}
									>
										{item.title}
									</h3>
									<p className={`poster-body ${styles.text}`}>{item.text}</p>
									<p className={`label ${styles.tag}`}>{item.tag}</p>
								</div>
							</article>
						);
					})}
				</div>

				<div className={styles.footRow}>
					<p className={`mono ${styles.annotation}`}>{annotations[1]}</p>
					<p className={`label ${styles.footLabel}`}>
						{stripPrintColon(sectionLabels[1])}
					</p>
				</div>
			</div>
		</section>
	);
}
