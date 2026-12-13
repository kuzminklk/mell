import type {Metadata, Viewport} from 'next';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {site} from '@/lib/site';
import {hours} from '@/content/venue';
import {HERO} from '@/content/media';
import StageBackdrop from '@/components/ui/StageBackdrop';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import '../globals.css';

type LocaleLayoutProps = {
	children: React.ReactNode;
	params: Promise<{locale: string}>;
};

export function generateStaticParams() {
	return routing.locales.map((locale) => ({locale}));
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: site.themeColor,
	colorScheme: 'dark',
};

const FONT_PRELOADS = [
	'/fonts/oswald-normal-cyrillic-300-700.woff2',
	'/fonts/oswald-normal-latin-300-700.woff2',
	'/fonts/unbounded-normal-cyrillic-300-900.woff2',
	'/fonts/unbounded-normal-latin-300-900.woff2',
	'/fonts/golos-text-normal-cyrillic-400-900.woff2',
	'/fonts/golos-text-normal-latin-400-900.woff2',
];

/** Opening hours may gain a `closed` flag from the content catalogue. */
type OpeningDay = {open: string; close: string; closed?: boolean};

const SCHEMA_DAYS = [
	'Monday',
	'Tuesday',
	'Wednesday',
	'Thursday',
	'Friday',
	'Saturday',
	'Sunday',
] as const;

export async function generateMetadata({
	params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
	const {locale: requested} = await params;
	if (!hasLocale(routing.locales, requested)) return {};
	const locale = requested as Locale;
	const t = await getTranslations({locale, namespace: 'meta'});

	return {
		metadataBase: new URL(site.url),
		title: {
			default: t('title'),
			template: `%s — ${t('siteName')}`,
		},
		description: t('description'),
		keywords: t('keywords'),
		applicationName: t('siteName'),
		authors: [{name: site.studio.author, url: site.studio.authorUrl}],
		creator: site.studio.name,
		publisher: t('siteName'),
		formatDetection: {telephone: false, address: false, email: false},
		icons: {
			icon: [
				{url: '/favicon.svg', type: 'image/svg+xml'},
				{url: '/icon.png', sizes: '512x512', type: 'image/png'},
			],
			apple: [{url: '/apple-icon.png', sizes: '180x180', type: 'image/png'}],
		},
		openGraph: {
			type: 'website',
			url: `${site.url}/${locale}`,
			siteName: t('siteName'),
			locale,
			title: t('title'),
			description: t('description'),
			images: [
				{
					url: `${site.url}/og/${locale}.png`,
					width: 1200,
					height: 630,
					alt: t('ogAlt'),
				},
			],
		},
	};
}

export default async function LocaleLayout({children, params}: LocaleLayoutProps) {
	const {locale} = await params;
	if (!hasLocale(routing.locales, locale)) {
		notFound();
	}

	setRequestLocale(locale);
	const t = await getTranslations('a11y');
	const meta = await getTranslations({locale, namespace: 'meta'});

	// Local business structured data — venue facts only, no customer data.
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'BarOrPub',
		name: site.name,
		description: meta('description'),
		url: `${site.url}/${locale}`,
		telephone: site.phoneHref.replace(/^tel:/, ''),
		image: `${site.url}/og/${locale}.png`,
		address: {
			'@type': 'PostalAddress',
			streetAddress: site.street,
			addressLocality: site.cityRu,
			addressCountry: 'BY',
		},
		geo: {
			'@type': 'GeoCoordinates',
			latitude: site.geo.lat,
			longitude: site.geo.lon,
		},
		sameAs: [site.instagram],
		openingHoursSpecification: (hours as readonly OpeningDay[]).flatMap((day, index) =>
			day.closed
				? []
				: [
						{
							'@type': 'OpeningHoursSpecification',
							dayOfWeek: `https://schema.org/${SCHEMA_DAYS[index]}`,
							opens: day.open,
							closes: day.close === '00:00' ? '23:59' : day.close,
						},
					],
		),
	};

	return (
		<html lang={locale}>
			<head>
				{FONT_PRELOADS.map((href) => (
					<link
						key={href}
						rel="preload"
						href={href}
						as="font"
						type="font/woff2"
						crossOrigin="anonymous"
					/>
				))}
			</head>
			<body>
				<NextIntlClientProvider>
					<div className="stage">
						<StageBackdrop
							image={{
								...HERO.room,
								src: '/images/print/hero-room-halftone.webp',
							}}
							priority
						/>
						<div className="sheet">
							<a className="skip-link" href="#main">
								{t('skipToContent')}
							</a>
							<Header />
							<main id="main">{children}</main>
							<Footer />
						</div>
					</div>
					<script
						type="application/ld+json"
						dangerouslySetInnerHTML={{
							__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
						}}
					/>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
