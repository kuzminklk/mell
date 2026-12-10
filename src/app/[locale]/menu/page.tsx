import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import MenuHero from '@/components/sections/menu/MenuHero';
import MenuKitchen from '@/components/sections/menu/MenuKitchen';
import MenuBar from '@/components/sections/menu/MenuBar';
import MenuHookah from '@/components/sections/menu/MenuHookah';
import MenuNote from '@/components/sections/menu/MenuNote';

type PageProps = {
	params: Promise<{locale: string}>;
};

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

	return (
		<>
			<MenuHero />
			<MenuKitchen />
			<MenuBar />
			<MenuHookah />
			<MenuNote />
		</>
	);
}
