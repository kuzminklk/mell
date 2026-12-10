/** Site-wide constants that are language-independent. */

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const site = {
	name: 'Mell',
	fullName: 'Cafe Mell · Lounge Bar',
	/** Browser theme colour for meta tags and the web manifest (matches --bg). */
	themeColor: '#0a090b',
	url:
		process.env.NEXT_PUBLIC_SITE_URL ??
		(vercelHost ? `https://${vercelHost}` : 'https://mell-lounge.vercel.app'),
	city: 'Volkovysk',
	cityRu: 'Волковыск',
	addressLine: 'ул. Зенитчиков, 19Б, Волковыск',
	street: 'ул. Зенитчиков, 19Б',
	phone: '+375 33 992 44 44',
	phoneHref: 'tel:+375339924444',
	instagram: 'https://www.instagram.com/cafe_mell_loungebar',
	instagramHandle: '@cafe_mell_loungebar',
	geo: {lat: 53.153548, lon: 24.458292},
	maps: {
		google: 'https://www.google.com/maps/search/?api=1&query=53.153548,24.458292',
		yandex: 'https://yandex.by/maps/?pt=24.458292,53.153548&z=17&l=map',
		osm: 'https://www.openstreetmap.org/?mlat=53.153548&mlon=24.458292#map=18/53.153548/24.458292',
	},
	studio: {
		name: 'Digital Belarus',
		url: 'https://digital-belarus.vercel.app',
		author: 'Daniel Kuzmin',
		authorUrl: 'https://kuzminklk.vercel.app/about',
	},
} as const;

/** Main navigation: page routes, in order. Keys map to `nav.*` in the catalogs. */
export const mainNav = [
	{key: 'play', href: '/play'},
	{key: 'menuPage', href: '/menu'},
	{key: 'events', href: '/events'},
	{key: 'gallery', href: '/gallery'},
	{key: 'visit', href: '/visit'},
] as const;

/** All static routes, used by the sitemap and tests. `''` is the home page. */
export const routes = ['', '/play', '/menu', '/events', '/gallery', '/visit'] as const;
