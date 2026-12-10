import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Ticker from '@/components/ui/Ticker';
import CtaBar from '@/components/ui/CtaBar';
import styles from './Footer.module.css';

/** Poster footer: closing line, small-print columns, giant cropped blob and credits. */
export default async function Footer() {
	const t = await getTranslations();
	const locale = (await getLocale()) as Locale;
	const ticker = t.raw('poster.shared.ticker') as string[];
	const columns = t.raw('poster.footer.columns') as string[];

	return (
		<footer className={`band--ink ${styles.footer}`}>
			<Ticker items={ticker} tone="paper" size="lg" className={styles.ticker} />

			<div className={styles.top}>
				<p className={`poster-title poster-title--xl ${styles.giantLine}`}>
					{t('poster.footer.giantLine')}
				</p>
				<p className={`annotation ${styles.closing}`}>{t('poster.footer.closingKicker')}</p>
			</div>

			<div className={styles.columns}>
				<div className={styles.column}>
					<p className={`label ${styles.columnTitle}`}>{t('footer.navTitle')}</p>
					<ul>
						<li>
							<Link href="/">{t('nav.home')}</Link>
						</li>
						{mainNav.map((item) => (
							<li key={item.key}>
								<Link href={item.href}>{t(`nav.${item.key}`)}</Link>
							</li>
						))}
					</ul>
				</div>

				<div className={styles.column}>
					<p className={`label ${styles.columnTitle}`}>{columns[1]}</p>
					<ul>
						<li>
							<a href={site.phoneHref}>{site.phone}</a>
						</li>
						<li>
							<a href={site.instagram} target="_blank" rel="noreferrer">
								{site.instagramHandle}
								<span className="sr-only">{t('a11y.external')}</span>
							</a>
						</li>
						<li>
							<CtaBar
								href={site.phoneHref}
								tone="paper"
								size="inline"
								arrows="in"
								className={styles.cta}
							>
								{t('poster.shared.ctaBar')}
							</CtaBar>
						</li>
					</ul>
				</div>

				<div className={styles.column}>
					<p className={`label ${styles.columnTitle}`}>{columns[2]}</p>
					<ul>
						<li className={styles.address}>{site.addressLine}</li>
						<li>{t('common.openFrom')}</li>
						<li className={styles.muted}>{t('common.hoursNote')}</li>
						<li>
							<Link href="/visit" className="link-underline">
								{t('footer.hoursTitle')}
							</Link>
						</li>
					</ul>
				</div>

				<div className={styles.column}>
					<p className={`label ${styles.columnTitle}`}>{columns[6]}</p>
					<ul>
						<li>
							<a href={site.instagram} target="_blank" rel="noreferrer">
								{site.instagramHandle}
								<span className="sr-only">{t('a11y.external')}</span>
							</a>
						</li>
						<li>
							<a href={site.maps.google} target="_blank" rel="noreferrer">
								{columns[2]}
								<span className="sr-only">{t('a11y.external')}</span>
							</a>
						</li>
					</ul>
					<nav className={styles.locales} aria-label={t('a11y.language')}>
						{routing.locales.map((item) => (
							<Link
								key={item}
								href="/"
								locale={item}
								lang={item}
								aria-label={localeNames[item].native}
								data-active={item === locale ? 'true' : undefined}
								aria-current={item === locale ? 'page' : undefined}
							>
								{localeNames[item].short}
							</Link>
						))}
					</nav>
				</div>
			</div>

			<div className={styles.credits}>
				<p>
					{t('footer.photoCredits')} · <span>{t('footer.rights')}</span>
				</p>
				<p>
					<a href={site.studio.url} target="_blank" rel="noreferrer">
						{t('footer.studioCredit')}
						<span className="sr-only">{t('a11y.external')}</span>
					</a>
					<span aria-hidden="true"> · </span>
					<a href={site.studio.authorUrl} target="_blank" rel="noreferrer">
						{site.studio.author}
						<span className="sr-only">{t('a11y.external')}</span>
					</a>
				</p>
			</div>

			<div className={`blob-crop blob-crop--bottom ${styles.crop}`} aria-hidden="true">
				<BlobWordmark tone="cream" size="hero" decorative className={styles.blob} />
			</div>
		</footer>
	);
}
