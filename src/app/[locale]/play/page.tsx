import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import PlayHero from '@/components/sections/play/PlayHero';
import PlayBilliards from '@/components/sections/play/PlayBilliards';
import PlayCta from '@/components/sections/play/PlayCta';

type PageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'play.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/play',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function PlayPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);

	return (
		<>
			<PlayHero />
			<PlayBilliards />
			<PlayCta />
		</>
	);
}
