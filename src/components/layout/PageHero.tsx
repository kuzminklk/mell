import type {ReactNode} from 'react';
import type {ImageAsset} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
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
 * Shared editorial page header for inner routes: kicker, display title, lead,
 * and one tilted photograph with a handwritten caption. The public prop API is
 * stable — every inner route composes it.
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
		<section className={styles.hero}>
			<div className={`container ${styles.grid}`}>
				<div className={styles.copy}>
					<p className="kicker">{kicker}</p>
					<h1 className={`display-title display-title--lg ${styles.title}`}>{title}</h1>
					{lead ? <p className={`lead ${styles.lead}`}>{lead}</p> : null}
					{aside ? <div className={styles.aside}>{aside}</div> : null}
				</div>

				{image ? (
					<figure className={styles.figure}>
						<span className={styles.tape} aria-hidden="true" />
						<Photo
							image={image}
							alt={imageAlt || caption || title}
							sizes="(max-width: 900px) 100vw, 44vw"
							priority={priority}
							tone="warm"
							className={styles.image}
						/>
						<Starburst className={styles.star} size={64} variant="rays" />
						{caption ? (
							<figcaption className={`hand ${styles.caption}`}>{caption}</figcaption>
						) : null}
					</figure>
				) : null}
			</div>
		</section>
	);
}
