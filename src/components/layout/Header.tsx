'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import MellMark from '@/components/brand/MellMark';
import MellWordmark from '@/components/brand/MellWordmark';
import CtaBar from '@/components/ui/CtaBar';
import styles from './Header.module.css';

const MENU_ID = 'site-menu';

/** Quiet print masthead: brand, plain small-caps nav, locale switch and one CTA. */
export default function Header() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);

	const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	useEffect(() => {
		const closeOnHistoryChange = () => setOpen(false);
		window.addEventListener('popstate', closeOnHistoryChange);
		return () => window.removeEventListener('popstate', closeOnHistoryChange);
	}, []);

	useEffect(() => {
		const query = window.matchMedia('(min-width: 1024px)');
		const onChange = () => {
			if (query.matches) setOpen(false);
		};
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	}, []);

	useEffect(() => {
		if (!open) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const getFocusable = () => {
			const panel = panelRef.current;
			if (!panel) return [] as HTMLElement[];
			return Array.from(
				panel.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
				),
			);
		};

		const frame = window.requestAnimationFrame(() => {
			getFocusable()[0]?.focus();
		});

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				setOpen(false);
				toggleRef.current?.focus();
				return;
			}
			if (event.key !== 'Tab') return;

			const focusable = getFocusable();
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const active = document.activeElement;

			if (!panelRef.current?.contains(active)) {
				event.preventDefault();
				first.focus();
				return;
			}
			if (event.shiftKey && active === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener('keydown', onKeyDown);
			window.cancelAnimationFrame(frame);
		};
	}, [open]);

	const localeLinks = (closeOnClick: boolean, variant: 'header' | 'panel') =>
		routing.locales.map((item) => (
			<Link
				key={item}
				href={pathname || '/'}
				locale={item}
				lang={item}
				className={variant === 'header' ? styles.locale : styles.panelLocale}
				data-active={item === locale ? 'true' : 'false'}
				aria-label={localeNames[item].native}
				aria-current={item === locale ? 'page' : undefined}
				onClick={closeOnClick ? () => setOpen(false) : undefined}
			>
				{localeNames[item].short}
			</Link>
		));

	return (
		<header className={styles.header} data-open={open ? 'true' : 'false'}>
			<div className={styles.row}>
				<Link href="/" className={styles.brand} aria-label={t('meta.siteName')}>
					<MellMark size={26} />
					<span className={styles.brandText}>
						<MellWordmark size="brand" className={styles.wordmark} />
						<span className={styles.brandSub}>lounge bar</span>
					</span>
				</Link>

				<nav className={styles.nav} aria-label={t('a11y.mainNav')}>
					{mainNav.map((item) => (
						<Link
							key={item.key}
							href={item.href}
							className={styles.navLink}
							data-active={isActive(item.href) ? 'true' : 'false'}
							aria-current={isActive(item.href) ? 'page' : undefined}
						>
							{t(`nav.${item.key}`)}
						</Link>
					))}
				</nav>

				<div className={styles.actions}>
					<nav className={styles.locales} aria-label={t('a11y.language')}>
						{localeLinks(false, 'header')}
					</nav>

					<CtaBar href={site.phoneHref} size="inline" arrows="in" className={styles.cta}>
						{t('poster.shared.ctaBar')}
					</CtaBar>

					<button
						ref={toggleRef}
						type="button"
						className={styles.toggle}
						aria-expanded={open}
						aria-controls={MENU_ID}
						aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
						onClick={() => setOpen((value) => !value)}
					>
						<span className={styles.toggleBars} aria-hidden="true">
							<span />
							<span />
						</span>
						<span className={styles.toggleLabel} aria-hidden="true">
							{t('nav.menuPage')}
						</span>
					</button>
				</div>
			</div>

			<div
				ref={panelRef}
				id={MENU_ID}
				className={styles.panel}
				aria-hidden={!open}
				inert={!open}
			>
				<div className={styles.panelInner}>
					<div className={styles.panelTop}>
						<span className={styles.panelBrand}>
							<MellMark size={24} />
							<span className="wordmark wordmark--brand">MELL</span>
						</span>
						<button
							type="button"
							className={styles.panelClose}
							aria-label={t('a11y.closeMenu')}
							onClick={() => {
								setOpen(false);
								toggleRef.current?.focus();
							}}
						>
							<span aria-hidden="true">×</span>
						</button>
					</div>

					<nav className={styles.mobileNav} aria-label={t('a11y.mainNav')}>
						{mainNav.map((item) => (
							<Link
								key={item.key}
								href={item.href}
								className={styles.mobileLink}
								data-active={isActive(item.href) ? 'true' : 'false'}
								aria-current={isActive(item.href) ? 'page' : undefined}
								onClick={() => setOpen(false)}
							>
								{t(`nav.${item.key}`)}
							</Link>
						))}
					</nav>

					<div className={styles.panelFoot}>
						<a href={site.phoneHref} className={styles.panelCta}>
							<span aria-hidden="true">→</span>
							{t('poster.shared.ctaBar')}
							<span aria-hidden="true">←</span>
						</a>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={styles.panelInstagram}
							onClick={() => setOpen(false)}
						>
							{site.instagramHandle}
							<span className="sr-only">{t('a11y.external')}</span>
						</a>
						<nav className={styles.panelLocales} aria-label={t('a11y.language')}>
							{localeLinks(true, 'panel')}
						</nav>
					</div>
				</div>
			</div>
		</header>
	);
}
