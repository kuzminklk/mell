import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import {DoodleArrow} from '@/components/brand/Doodles';
import styles from './MenuKitchen.module.css';

type MenuItem = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItem[]};
type GalleryItem = {alt: string; caption: string};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Kitchen menu board on ink: dish names in poster type with dotted leaders. */
export default async function MenuKitchen() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const galleryPage = await getTranslations('galleryPage');

	const categories = t.raw('categories') as MenuCategory[];
	const kitchen = categories.find((category) => category.id === 'kitchen');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const lines = poster.raw('lines') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];

	if (!kitchen) return null;

	return (
		<section
			id="kitchen"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="menu-kitchen-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{kitchen.num}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="menu-kitchen-title"
						kicker={labelText(sectionLabels[0] ?? '')}
						index={kitchen.num}
						title={kitchen.title}
						lead={kitchen.note}
						ghost
					/>
					<Sticker tone="red" tilt="right" size="lg" className={styles.headSticker}>
						{labelText(lines[1] ?? '')}
					</Sticker>
				</div>

				<div className={styles.body}>
					<ul className={styles.items}>
						{kitchen.items.map((item, index) => (
							<li className={styles.item} key={item.name}>
								<span className="label">{String(index + 1).padStart(2, '0')}</span>
								<h3 className={`poster-title poster-title--xs ${styles.itemName}`}>
									{item.name}
								</h3>
								<span className="leader leader--dotted" aria-hidden="true" />
								<p className={`poster-smallprint ${styles.itemText}`}>
									{item.text}
								</p>
							</li>
						))}
					</ul>

					<div className={styles.media}>
						<figure className={`paper-frame paper-frame--taped ${styles.shot}`}>
							<Photo
								image={PAGE.menuPasta}
								alt={items[4]?.alt ?? ''}
								sizes="(max-width: 900px) 92vw, 26vw"
								print
							/>
							<figcaption className="paper-frame__caption annotation">
								{items[4]?.caption}
							</figcaption>
						</figure>

						<BlobWordmark
							size="accent"
							tone="cream"
							decorative
							labels={false}
							className={styles.blob}
						/>

						<div className={styles.annotationWrap}>
							<p className="annotation">{t('note')}</p>
							<DoodleArrow
								variant="curve"
								className={`doodle-paper ${styles.arrow}`}
								size={120}
							/>
						</div>

						<p className={styles.annotationLine}>
							<span className="label">{labelText(lines[0] ?? '')}</span>
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
