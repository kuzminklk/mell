import {getTranslations} from 'next-intl/server';
import Starburst from '@/components/brand/Starburst';
import styles from './MenuHookah.module.css';

type MenuItem = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItem[]};

/** Hookah category on a cream paper band — the mid-page collage break of the menu. */
export default async function MenuHookah() {
	const t = await getTranslations('menuPage');
	const categories = t.raw('categories') as MenuCategory[];
	const hookah = categories.find((category) => category.id === 'hookah');

	if (!hookah) return null;

	return (
		<section
			className={`section surface-paper ${styles.section}`}
			aria-labelledby="menu-hookah-title"
		>
			<span className={styles.watermark} aria-hidden="true">
				{hookah.num}
			</span>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<div className={styles.heading}>
						<span className={styles.index} aria-hidden="true">
							{hookah.num}
						</span>
						<h2 id="menu-hookah-title" className="display-title">
							{hookah.title}
						</h2>
					</div>
					<p className={`lead ${styles.lead}`}>{hookah.note}</p>
					<ul className={styles.items}>
						{hookah.items.map((item) => (
							<li key={item.name} className={styles.item}>
								<p className={styles.itemName}>{item.name}</p>
								<p className={styles.itemText}>{item.text}</p>
							</li>
						))}
					</ul>
				</div>

				<div className={styles.art} aria-hidden="true">
					<span className={styles.disc}>
						<span className={styles.discInner}>{hookah.num}</span>
					</span>
					<Starburst className={styles.star} size={64} />
					<span className={`sticker sticker--red ${styles.sticker}`}>{hookah.title}</span>
				</div>
			</div>
		</section>
	);
}
