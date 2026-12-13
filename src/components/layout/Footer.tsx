import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import BlobWordmark from '@/components/brand/BlobWordmark';
import styles from './Footer.module.css';

/** Quiet print colophon: four small-print columns, cropped wordmark, credits. */
export default async function Footer() {
	const t = await getTranslations();
	const locale = (await getLocale()) as Locale;
	const columns = t.raw('poster.footer.columns') as string[];

	return (
		<footer className={`band--ink ${styles.footer}`}>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.columns}>
					<nav className={styles.column} aria-label={t('a11y.footerNav')}>
						<p className={`label ${styles.columnTitle}`}>{t('footer.navTitle')}</p>
						<ul className="typewriter">
							<li>
								<Link href="/">{t('nav.home')}</Link>
							</li>
							{mainNav.map((item) => (
								<li key={item.key}>
									<Link href={item.href}>{t(`nav.${item.key}`)}</Link>
								</li>
							))}
						</ul>
					</nav>

					<div className={styles.column}>
						<p className={`label ${styles.columnTitle}`}>{t('footer.contactTitle')}</p>
						<ul className="typewriter">
							<li>
								<a href={site.phoneHref}>{site.phone}</a>
							</li>
							<li>
								<a href={site.instagram} target="_blank" rel="noreferrer">
									{site.instagramHandle}
									<span className="sr-only">{t('a11y.external')}</span>
								</a>
							</li>
						</ul>
					</div>

					<div className={styles.column}>
						<p className={`label ${styles.columnTitle}`}>{t('footer.hoursTitle')}</p>
						<ul className="typewriter">
							<li>{t('common.openFrom')}</li>
							<li className={styles.muted}>{t('common.hoursNote')}</li>
							<li>
								<Link href="/visit" className={styles.link}>
									{t('nav.visit')}
								</Link>
							</li>
						</ul>
					</div>

					<div className={styles.column}>
						<p className={`label ${styles.columnTitle}`}>{columns[6]}</p>
						<ul className="typewriter">
							<li>
								<a href={site.instagram} target="_blank" rel="noreferrer">
									{site.instagramHandle}
									<span className="sr-only">{t('a11y.external')}</span>
								</a>
							</li>
							<li>
								<a href={site.maps.google} target="_blank" rel="noreferrer">
									{t('visitPage.map.google')}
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
			</div>
		</footer>
	);
}
