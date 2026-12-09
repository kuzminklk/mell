import type {Metadata, Viewport} from 'next';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {site} from '@/lib/site';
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
	themeColor: '#0a090b',
	colorScheme: 'dark',
};

const FONT_PRELOADS = [
	'/fonts/unbounded-normal-cyrillic-300-900.woff2',
	'/fonts/unbounded-normal-latin-300-900.woff2',
	'/fonts/golos-text-normal-cyrillic-400-900.woff2',
	'/fonts/golos-text-normal-latin-400-900.woff2',
];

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
					<a className="skip-link" href="#main">
						{t('skipToContent')}
					</a>
					<Header />
					<main id="main">{children}</main>
					<Footer />
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
