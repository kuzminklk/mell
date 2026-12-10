import {getTranslations} from 'next-intl/server';
import SectionHeading from '@/components/ui/SectionHeading';
import Sticker from '@/components/brand/Sticker';
import Starburst from '@/components/brand/Starburst';
import styles from './MenuHookah.module.css';

type MenuItem = {name: string; text: string};
type MenuCategory = {id: string; num: string; title: string; note: string; items: MenuItem[]};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Hookah category printed on the red band. */
export default async function MenuHookah() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const shared = await getTranslations('poster.shared');
	const hoursPoster = await getTranslations('poster.hours');

	const categories = t.raw('categories') as MenuCategory[];
	const hookah = categories.find((category) => category.id === 'hookah');
	const sectionLabels = poster.raw('sectionLabels') as string[];
	const experienceStickers = shared.raw('experienceStickers') as string[];

	if (!hookah) return null;

	return (
		<section
			id="hookah"
			className={`band band--red ${styles.section}`}
			aria-labelledby="menu-hookah-title"
		>
			<span className={styles.ghostNum} aria-hidden="true">
				{hookah.num}
			</span>

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<SectionHeading
						id="menu-hookah-title"
						kicker={labelText(sectionLabels[2] ?? '')}
						index={hookah.num}
						title={hookah.title}
						lead={hookah.note}
					/>
					<Sticker tone="cream" tilt="right" size="lg" className={styles.headSticker}>
						{experienceStickers[3]}
					</Sticker>
				</div>

				<ul className={styles.items}>
					{hookah.items.map((item) => (
						<li className={styles.item} key={item.name}>
							<h3 className={`poster-title poster-title--sm ${styles.itemName}`}>
								{item.name}
							</h3>
							<p className={`poster-lead ${styles.itemText}`}>{item.text}</p>
						</li>
					))}
				</ul>

				<p className={`smallprint ${styles.lateNote}`}>{hoursPoster('lateNote')}</p>
				<Starburst variant="spiked" outline className={styles.star} size={190} />
			</div>
		</section>
	);
}
