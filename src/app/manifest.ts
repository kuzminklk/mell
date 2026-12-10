import type {MetadataRoute} from 'next';
import {site} from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Mell — lounge bar, Volkovysk',
		short_name: 'Mell',
		description:
			'Lounge bar in Volkovysk: Russian and American billiards, PlayStation 5, table football, hookah, kitchen and bar.',
		start_url: '/ru',
		display: 'standalone',
		background_color: site.themeColor,
		theme_color: site.themeColor,
		lang: 'ru',
		icons: [
			{src: '/icon.png', sizes: '512x512', type: 'image/png'},
			{src: '/apple-icon.png', sizes: '180x180', type: 'image/png'},
			{src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml'},
		],
	};
}
