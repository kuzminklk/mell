import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {PAGE} from '@/content/media';
import PageHero from '@/components/layout/PageHero';
import MenuBoard from '@/components/sections/menu/MenuBoard';
import MenuHookah from '@/components/sections/menu/MenuHookah';
import MenuNote from '@/components/sections/menu/MenuNote';
import styles from './page.module.css';

type PageProps = {
	params: Promise<{locale: string}>;
};

type MenuCategory = {id: string; num: string; title: string};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'menuPage.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/menu',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function MenuPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations('menuPage');
	const nav = await getTranslations('nav');
	const categories = t.raw('categories') as MenuCategory[];

	return (
		<>
			<PageHero
				kicker={t('hero.kicker')}
				title={t('hero.title')}
				lead={t('hero.lead')}
				image={PAGE.menuBurger}
				caption={t('hero.caption')}
				aside={
					<nav className={styles.jump} aria-label={nav('label')}>
						{categories.map((category) => (
							<a
								key={category.id}
								href={`#${category.id}`}
								className={`tag ${styles.jumpLink}`}
							>
								<span className={styles.jumpNum} aria-hidden="true">
									{category.num}
								</span>
								{category.title}
							</a>
						))}
					</nav>
				}
			/>
			<MenuBoard />
			<MenuHookah />
			<MenuNote />
		</>
	);
}
