import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import Marquee from '@/components/ui/Marquee';
import styles from './MenuBoard.module.css';

type MenuItem = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItem[]};
type GalleryItem = {alt: string; caption: string};

/** Kitchen and bar categories laid out as an alternating editorial menu board. */
export default async function MenuBoard() {
	const t = await getTranslations('menuPage');
	const galleryPage = await getTranslations('galleryPage');
	const categories = t.raw('categories') as MenuCategory[];
	const items = galleryPage.raw('items') as GalleryItem[];

	const kitchen = categories.find((category) => category.id === 'kitchen');
	const bar = categories.find((category) => category.id === 'bar');

	const runnable = [...(kitchen?.items ?? []), ...(bar?.items ?? [])].map((item) => item.name);

	return (
		<section className={`section ${styles.section}`}>
			<div className={`container ${styles.inner}`}>
				<Marquee items={runnable} speed="slow" className={styles.marquee} />

				{kitchen ? (
					<article
						id="kitchen"
						className={styles.category}
						aria-labelledby="menu-kitchen-title"
					>
						<div className={styles.copy}>
							<div className={styles.heading}>
								<span
									className={`numeral numeral--red ${styles.index}`}
									aria-hidden="true"
								>
									{kitchen.num}
								</span>
								<h2 id="menu-kitchen-title" className="display-title">
									{kitchen.title}
								</h2>
							</div>
							<p className={styles.note}>{kitchen.note}</p>
							<ul className={styles.items}>
								{kitchen.items.map((item) => (
									<li key={item.name} className={styles.item}>
										<p className={styles.itemName}>{item.name}</p>
										<p className={styles.itemText}>{item.text}</p>
									</li>
								))}
							</ul>
						</div>

						<div className={styles.media}>
							<Photo
								image={PAGE.menuPasta}
								alt={items[4].alt}
								sizes="(max-width: 900px) 92vw, 40vw"
								frame="red"
								tilt="right"
								caption={items[4].caption}
								grain
								className={styles.photo}
							/>
							<Sticker tone="gold" tilt="left" className={styles.sticker}>
								{kitchen.title}
							</Sticker>
							<Starburst className={styles.star} size={58} variant="sparkle" />
						</div>
					</article>
				) : null}

				{bar ? (
					<article
						id="bar"
						className={`${styles.category} ${styles.reversed}`}
						aria-labelledby="menu-bar-title"
					>
						<div className={styles.copy}>
							<div className={styles.heading}>
								<span
									className={`numeral numeral--red ${styles.index}`}
									aria-hidden="true"
								>
									{bar.num}
								</span>
								<h2 id="menu-bar-title" className="display-title">
									{bar.title}
								</h2>
							</div>
							<p className={styles.note}>{bar.note}</p>
							<ul className={styles.items}>
								{bar.items.map((item) => (
									<li key={item.name} className={styles.item}>
										<p className={styles.itemName}>{item.name}</p>
										<p className={styles.itemText}>{item.text}</p>
									</li>
								))}
							</ul>
						</div>

						<div className={`${styles.media} ${styles.mediaPair}`}>
							<div className={styles.figureDrink}>
								<Photo
									image={PAGE.menuDrink}
									alt={items[7].alt}
									sizes="(max-width: 900px) 62vw, 28vw"
									frame="red"
									tilt="right"
									caption={items[7].caption}
									grain
									className={styles.photo}
								/>
							</div>
							<div className={styles.figureDessert}>
								<Photo
									image={PAGE.menuDessert}
									alt={items[6].alt}
									sizes="(max-width: 900px) 40vw, 18vw"
									frame="gold"
									tilt="left-lg"
									className={styles.photoSquare}
								/>
							</div>
							<Sticker tone="red" tilt="right" className={styles.stickerPair}>
								{bar.title}
							</Sticker>
						</div>
					</article>
				) : null}
			</div>
		</section>
	);
}
