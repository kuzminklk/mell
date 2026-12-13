import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './MenuBoard.module.css';

type MenuItemData = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItemData[]};

/** One calm printed menu band: kitchen, bar and hookah rows plus a single food print. */
export default async function MenuBoard() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');

	const galleryPage = await getTranslations('galleryPage');

	type GalleryItem = {alt: string; caption: string};
	const categories = t.raw('categories') as MenuCategory[];
	const lines = poster.raw('lines') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	return (
		<section
			id="menu-board"
			className={`band band--ink band--calm ${styles.section}`}
			aria-labelledby="menu-board-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<SectionHeading
					id="menu-board-title"
					kicker={t('hero.kicker')}
					title={poster('eyebrow')}
				/>

				<div className={styles.grid}>
					<div className={styles.categories}>
						{categories.map((category) => (
							<article className={styles.category} key={category.id}>
								<p className="label">{category.num}</p>
								<h3 className="poster-title poster-title--sm">{category.title}</h3>
								<p className={styles.categoryNote}>{category.note}</p>
								<ul className={styles.items}>
									{category.items.map((item) => (
										<li className={styles.item} key={item.name}>
											<h4
												className={`poster-title poster-title--xs ${styles.itemName}`}
											>
												{item.name}
											</h4>
											<p className="smallprint">{item.text}</p>
										</li>
									))}
								</ul>
							</article>
						))}
					</div>

					<div className={styles.media}>
						<figure className="cutout cutout--torn">
							{/* Food is the one place v3 keeps a full-colour print. */}
							<Photo
								image={PAGE.menuPasta}
								alt={items[4]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 30vw"
							/>
							<figcaption className="cutout__caption">{items[4]?.caption}</figcaption>
						</figure>
						<p className={`typewriter ${styles.typeLine}`}>{lines[0]}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
