import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import MellMark from '@/components/brand/MellMark';
import ArrowIcon from '@/components/ui/ArrowIcon';
import styles from './Footer.module.css';

export default async function Footer() {
	const t = await getTranslations();
	const locale = (await getLocale()) as Locale;

	return (
		<footer className={styles.footer}>
			<div className={`container ${styles.container}`}>
				<div className={styles.top}>
					<div className={styles.brandBlock}>
						<Link href="/" className={styles.brand}>
							<MellMark size={40} />
							<span className={styles.wordmark}>MELL</span>
						</Link>
						<p className={styles.tagline}>{t('footer.tagline')}</p>
						<p className={styles.status}>
							<span className={styles.dot} aria-hidden="true" />
							{t('common.openFrom')} · {site.cityRu}
						</p>
					</div>

					<nav className={styles.column} aria-label={t('a11y.footerNav')}>
						<p className={`mono ${styles.columnTitle}`}>{t('footer.navTitle')}</p>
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
					</nav>

					<div className={styles.column}>
						<p className={`mono ${styles.columnTitle}`}>{t('footer.contactTitle')}</p>
						<ul>
							<li>
								<a href={site.phoneHref}>{site.phone}</a>
							</li>
							<li>
								<a href={site.instagram} target="_blank" rel="noreferrer">
									{site.instagramHandle}
								</a>
							</li>
							<li className={styles.mutedItem}>{site.addressLine}</li>
						</ul>
						<nav className={styles.locales} aria-label={t('a11y.language')}>
							{routing.locales.map((item) => (
								<Link
									key={item}
									href="/"
									locale={item}
									data-active={item === locale ? 'true' : undefined}
									aria-current={item === locale ? 'page' : undefined}
								>
									{localeNames[item].short}
								</Link>
							))}
						</nav>
					</div>

					<div className={styles.column}>
						<p className={`mono ${styles.columnTitle}`}>{t('footer.hoursTitle')}</p>
						<ul>
							<li>{t('common.openFrom')}</li>
							<li className={styles.mutedItem}>{t('common.hoursNote')}</li>
							<li>
								<Link href="/visit" className="link-underline">
									{t('footer.hoursTitle')}
									<ArrowIcon size={11} />
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<div className={styles.bottom}>
					<p className={styles.credits}>
						{t('footer.photoCredits')} · <span>{t('footer.rights')}</span>
					</p>
					<p className={styles.credits}>
						<a href={site.studio.url} target="_blank" rel="noreferrer">
							{t('footer.studioCredit')}
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}
