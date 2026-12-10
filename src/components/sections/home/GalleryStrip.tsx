import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {HOME_GALLERY} from '@/content/pages';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import styles from './GalleryStrip.module.css';

type GalleryItem = {alt: string; caption: string};

/** A six-photograph editorial strip from the shared gallery manifest. */
export default async function GalleryStrip() {
	const t = await getTranslations('home.gallery');
	const gallery = await getTranslations('galleryPage');
	const items = gallery.raw('items') as GalleryItem[];

	return (
		<section
			className={`section--raised ${styles.section}`}
			aria-labelledby="gallery-strip-title"
		>
			<div className={`container ${styles.head}`}>
				<Starburst className={styles.star} size={70} />
				<SectionHeading
					kicker={t('kicker')}
					title={t('title')}
					lead={t('lead')}
					align="split"
					id="gallery-strip-title"
					titleClassName={styles.title}
					aside={
						<Link href="/gallery" className={`link-underline ${styles.cta}`}>
							{t('cta')}
							<ArrowIcon size={12} />
						</Link>
					}
				/>
			</div>

			<div className={`container ${styles.strip}`}>
				<ul className={styles.grid}>
					{HOME_GALLERY.map((image, index) => {
						const item = items[index] ?? items[0];
						return (
							<Reveal
								key={image.src}
								as="li"
								variant="up"
								delay={index * 60}
								className={styles.item}
							>
								<figure className={styles.figure}>
									<Photo
										image={image}
										alt={item.alt}
										sizes="(max-width: 640px) 44vw, (max-width: 1000px) 30vw, 21vw"
										tone={index % 3 === 1 ? 'mono' : 'warm'}
										className={styles.image}
									/>
									<figcaption className={styles.caption}>
										<span className={`mono ${styles.index}`} aria-hidden="true">
											{String(index + 1).padStart(2, '0')}
										</span>
										<span className={styles.captionText}>{item.caption}</span>
									</figcaption>
								</figure>
							</Reveal>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
