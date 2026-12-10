import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {GALLERY} from '@/content/media';
import GalleryHero from '@/components/sections/gallery/GalleryHero';
import GalleryGrid, {type GalleryPhoto} from '@/components/sections/gallery/GalleryGrid';
import GalleryCta from '@/components/sections/gallery/GalleryCta';

type PageProps = {
	params: Promise<{locale: string}>;
};

type GalleryItem = {alt: string; caption: string};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const meta = await getTranslations({locale, namespace: 'galleryPage.meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/gallery',
		title: meta('title'),
		description: meta('description'),
		imageAlt: meta('title'),
	});
}

export default async function GalleryPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);

	const t = await getTranslations('galleryPage');
	const a11y = await getTranslations('a11y');
	const poster = await getTranslations('poster.gallery');
	const items = t.raw('items') as GalleryItem[];

	const photos: GalleryPhoto[] = GALLERY.map((image, index) => ({
		...image,
		alt: items[index]?.alt ?? '',
		caption: items[index]?.caption ?? '',
	}));

	return (
		<>
			<GalleryHero />
			<GalleryGrid
				photos={photos}
				labels={{
					gallery: a11y('gallery'),
					open: a11y('galleryOpen'),
					close: a11y('galleryClose'),
					prev: a11y('galleryPrev'),
					next: a11y('galleryNext'),
				}}
				counter={poster('counter')}
				note={poster('note')}
			/>
			<GalleryCta />
		</>
	);
}
