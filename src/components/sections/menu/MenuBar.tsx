import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import {DoodleArrow} from '@/components/brand/Doodles';
import styles from './MenuBar.module.css';

type MenuItem = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItem[]};
type GalleryItem = {alt: string; caption: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Bar menu board on paper: drinks list and the milkshake/dessert prints. */
export default async function MenuBar() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const galleryPage = await getTranslations('galleryPage');

	const categories = t.raw('categories') as MenuCategory[];
	const bar = categories.find((category) => category.id === 'bar');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const lines = poster.raw('lines') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	if (!bar) return null;

	return (
		<section
			id="bar"
			className={`band band--paper ${styles.section}`}
			aria-labelledby="menu-bar-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{bar.num}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="menu-bar-title"
						kicker={labelText(sectionLabels[1] ?? '')}
						index={bar.num}
						title={bar.title}
						lead={bar.note}
					/>
					<Sticker tone="ink" tilt="left" size="lg" className={styles.headSticker}>
						{labelText(lines[0] ?? '')}
					</Sticker>
				</div>

				<div className={styles.body}>
					<div className={styles.media}>
						<figure className={`paper-frame paper-frame--taped ${styles.shotA}`}>
							<Photo
								image={PAGE.menuDrink}
								alt={items[7]?.alt ?? ''}
								sizes="(max-width: 900px) 62vw, 24vw"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[7]?.caption}
							</figcaption>
						</figure>
						<figure
							className={`paper-frame paper-frame--red paper-frame--small ${styles.shotB}`}
						>
							<Photo
								image={PAGE.menuDessert}
								alt={items[6]?.alt ?? ''}
								sizes="(max-width: 900px) 40vw, 15vw"
								print
							/>
						</figure>
						<div className={styles.annotationWrap}>
							<p className="annotation">{t('aside.text')}</p>
							<DoodleArrow
								variant="hook"
								className={`doodle-red ${styles.arrow}`}
								size={110}
							/>
						</div>
					</div>

					<ul className={styles.items}>
						{bar.items.map((item, index) => (
							<li className={styles.item} key={item.name}>
								<span className="label">{String(index + 1).padStart(2, '0')}</span>
								<h3 className={`poster-title poster-title--xs ${styles.itemName}`}>
									{item.name}
								</h3>
								<p className={`poster-smallprint ${styles.itemText}`}>
									{item.text}
								</p>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
