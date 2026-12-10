import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {GALLERY, PAGE, type ImageAsset} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import styles from './Experiences.module.css';

type ExperienceItem = {
	num: string;
	title: string;
	text: string;
	tag: string;
};

type ExperienceVisual = {
	image: ImageAsset;
	/** Localized alt text pulled from the catalogue that documents the photo. */
	alt: string;
};

/** Four numbered collage cards: billiards, PS5, table football, hookah and bar. */
export default async function Experiences() {
	const t = await getTranslations('home.experiences');
	const play = await getTranslations('play');
	const gallery = await getTranslations('galleryPage');
	const items = t.raw('items') as ExperienceItem[];

	const visuals: ExperienceVisual[] = [
		{image: PAGE.playBilliard, alt: play('hero.caption')},
		{image: GALLERY[8], alt: gallery('items.8.alt')},
		{image: GALLERY[11], alt: gallery('items.11.alt')},
		{image: GALLERY[10], alt: gallery('items.10.alt')},
	];

	return (
		<section
			id="experiences"
			className={`section--felt ${styles.section}`}
			aria-labelledby="experiences-title"
		>
			<div className={`container ${styles.head}`}>
				<Starburst className={styles.star} size={88} />
				<SectionHeading
					kicker={t('kicker')}
					title={t('title')}
					lead={t('lead')}
					align="split"
					id="experiences-title"
					titleClassName={styles.title}
					aside={
						<Link href="/play" className={`link-underline ${styles.cta}`}>
							{t('cta')}
							<ArrowIcon size={12} />
						</Link>
					}
				/>
			</div>

			<div className={`container ${styles.grid}`}>
				{items.map((item, index) => {
					const visual = visuals[index] ?? visuals[0];
					return (
						<Reveal
							key={item.num}
							as="article"
							variant="rise"
							delay={index * 70}
							className={styles.card}
						>
							<span
								className={`numeral numeral--outline ${styles.num}`}
								aria-hidden="true"
							>
								{item.num}
							</span>
							<figure className={styles.figure}>
								<Photo
									image={visual.image}
									alt={visual.alt}
									sizes="(max-width: 700px) 60vw, (max-width: 1100px) 40vw, 22vw"
									tone="duotone"
									className={styles.image}
								/>
							</figure>
							<div className={styles.body}>
								<h3 className={`display-title--sm ${styles.cardTitle}`}>
									{item.title}
								</h3>
								<p className={styles.cardText}>{item.text}</p>
								<span className={`tag tag--gold ${styles.tag}`}>{item.tag}</span>
							</div>
						</Reveal>
					);
				})}
			</div>
		</section>
	);
}
