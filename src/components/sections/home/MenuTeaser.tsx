import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import Note from '@/components/brand/Note';
import styles from './MenuTeaser.module.css';

/** Kitchen and bar teaser — a pinned menu collage next to the invitation to browse the menu. */
export default async function MenuTeaser() {
	const t = await getTranslations('home.menuTeaser');
	const gallery = await getTranslations('galleryPage');
	const tags = t.raw('tags') as string[];

	return (
		<section className={styles.section} aria-labelledby="menu-teaser-title">
			<div className={`container ${styles.grid}`}>
				<Reveal variant="fade" className={styles.collage}>
					<figure className={`${styles.shot} ${styles.shotBurger}`}>
						<span className={styles.tape} aria-hidden="true" />
						<Photo
							image={PAGE.menuBurger}
							alt={gallery('items.5.alt')}
							sizes="(max-width: 900px) 52vw, 20vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>
					<figure className={`${styles.shot} ${styles.shotPasta}`}>
						<Photo
							image={PAGE.menuPasta}
							alt={gallery('items.4.alt')}
							sizes="(max-width: 900px) 40vw, 16vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>
					<figure className={`${styles.shot} ${styles.shotDrink}`}>
						<Photo
							image={PAGE.menuDrink}
							alt={gallery('items.7.alt')}
							sizes="(max-width: 900px) 34vw, 13vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>
					<figure className={`${styles.shot} ${styles.shotDessert}`}>
						<Photo
							image={PAGE.menuDessert}
							alt={gallery('items.6.alt')}
							sizes="(max-width: 900px) 32vw, 12vw"
							tone="warm"
							className={styles.image}
						/>
					</figure>
					<Starburst className={styles.star} size={64} />
					<Note tone="muted" rotate="right" className={styles.caption}>
						{t('caption')}
					</Note>
				</Reveal>

				<Reveal variant="up" delay={80} className={styles.copy}>
					<p className="kicker">{t('kicker')}</p>
					<h2 id="menu-teaser-title" className={`display-title ${styles.title}`}>
						{t('title')}
					</h2>
					<p className={`lead ${styles.lead}`}>{t('lead')}</p>
					<ul className={styles.tags}>
						{tags.map((tag) => (
							<li key={tag} className="tag tag--gold">
								{tag}
							</li>
						))}
					</ul>
					<Link href="/menu" className={`btn btn--ghost ${styles.cta}`}>
						{t('cta')}
						<ArrowIcon />
					</Link>
				</Reveal>
			</div>
		</section>
	);
}
