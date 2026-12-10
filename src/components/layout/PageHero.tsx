import type {ReactNode} from 'react';
import type {ImageAsset} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import {PrintStar} from '@/components/brand/Doodles';
import styles from './PageHero.module.css';

type PageHeroProps = {
	kicker: string;
	title: string;
	lead?: string;
	image?: ImageAsset;
	imageAlt?: string;
	caption?: string;
	/** Decorative sticker or aside rendered above the image. */
	aside?: ReactNode;
	priority?: boolean;
};

/**
 * Shared poster page header for inner routes: `: LABEL` kicker, giant
 * condensed title, lead, aside and one taped duotone print. The public prop
 * API is stable — every inner route composes it.
 */
export default function PageHero({
	kicker,
	title,
	lead,
	image,
	imageAlt = '',
	caption,
	aside,
	priority = true,
}: PageHeroProps) {
	return (
		<section className={`band band--paper ${styles.hero}`}>
			<PrintStar size={18} className={styles.heroStar} />
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className={`label ${styles.kicker}`}>{kicker}</p>
					<h1 className={`poster-title poster-title--xl ${styles.title}`}>{title}</h1>
					{lead ? <p className={`poster-lead ${styles.lead}`}>{lead}</p> : null}
					{aside ? <div className={styles.aside}>{aside}</div> : null}
				</div>

				{image ? (
					<figure className={`paper-frame paper-frame--taped ${styles.figure}`}>
						<Photo
							image={image}
							alt={imageAlt || caption || title}
							sizes="(max-width: 900px) 100vw, 42vw"
							priority={priority}
							className={styles.image}
						/>
						<Starburst className={styles.star} size={58} variant="spiked" outline />
						<PrintStar size={14} className={styles.printStar} />
						{caption ? (
							<figcaption className={`annotation ${styles.caption}`}>
								{caption}
							</figcaption>
						) : null}
					</figure>
				) : null}
			</div>
		</section>
	);
}
