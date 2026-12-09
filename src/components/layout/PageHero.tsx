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

/** Shared editorial page header for inner routes: kicker, display title, photo. */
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
					<h1 className={styles.title}>{title}</h1>
					{lead ? <p className={styles.lead}>{lead}</p> : null}
					{aside ? <div className={styles.aside}>{aside}</div> : null}
				</div>
				{image ? (
					<figure className={styles.figure}>
						<div className={styles.frame}>
							<Photo
								image={image}
								alt={imageAlt || caption || title}
								sizes="(max-width: 900px) 100vw, 46vw"
								priority={priority}
								className={styles.image}
							/>
						</div>
						{caption ? <figcaption className="hand">{caption}</figcaption> : null}
					</figure>
				) : null}
			</div>
		</section>
	);
}
