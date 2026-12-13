import type {ReactNode} from 'react';
import type {ImageAsset} from '@/content/media';
import Photo from '@/components/ui/Photo';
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
 * Shared print page header for inner routes: `: LABEL`, a condensed headline,
 * lead and one cut-out monochrome print. The public prop API is stable.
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
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className={`label ${styles.kicker}`}>{kicker}</p>
					<h1 className={`poster-title ${styles.title}`}>{title}</h1>
					{lead ? <p className={`poster-lead ${styles.lead}`}>{lead}</p> : null}
					{aside ? <div className={styles.aside}>{aside}</div> : null}
				</div>

				{image ? (
					<figure className={`cutout cutout--flat ${styles.figure}`}>
						<Photo
							image={image}
							alt={imageAlt || caption || title}
							sizes="(max-width: 900px) 100vw, 44vw"
							priority={priority}
							treatment="ink"
						/>
						{caption ? (
							<figcaption className="cutout__caption">{caption}</figcaption>
						) : null}
					</figure>
				) : null}
			</div>
		</section>
	);
}
