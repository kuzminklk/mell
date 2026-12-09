'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import MellMark from '@/components/brand/MellMark';
import ArrowIcon from '@/components/ui/ArrowIcon';
import styles from './Header.module.css';

const MENU_ID = 'site-menu';

export default function Header() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const toggleRef = useRef<HTMLButtonElement>(null);

	const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 16);
		onScroll();
		window.addEventListener('scroll', onScroll, {passive: true});
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
				toggleRef.current?.focus();
			}
		};
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKeyDown);
		return () => {
			document.body.style.overflow = '';
			window.removeEventListener('keydown', onKeyDown);
		};
	}, [open]);

	return (
		<header
			id="top"
			className={styles.header}
			data-scrolled={scrolled ? 'true' : 'false'}
			data-open={open ? 'true' : 'false'}
		>
			<div className={`container ${styles.inner}`}>
				<Link href="/" className={styles.brand}>
					<MellMark size={38} />
					<span className={styles.brandText}>
						<span className={styles.wordmark}>MELL</span>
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
						{routing.locales.map((item) => (
							<Link
								key={item}
								href={pathname || '/'}
								locale={item}
								className={styles.locale}
								data-active={item === locale ? 'true' : 'false'}
								aria-current={item === locale ? 'page' : undefined}
								title={localeNames[item].native}
							>
								{localeNames[item].short}
							</Link>
						))}
					</nav>

					<a
						href={site.phoneHref}
						className={`${styles.phone} mono`}
						aria-label={`${t('common.phoneLabel')}: ${site.phone}`}
					>
						{site.phone}
					</a>

					<a href={site.phoneHref} className={`${styles.cta} btn btn--primary btn--small`}>
						{t('nav.book')}
						<ArrowIcon size={12} />
					</a>

					<button
						ref={toggleRef}
						type="button"
						className={styles.toggle}
						aria-expanded={open}
						aria-controls={MENU_ID}
						aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
						onClick={() => setOpen((value) => !value)}
					>
						<span />
						<span />
					</button>
				</div>
			</div>

			<div id={MENU_ID} className={styles.panel} aria-hidden={!open} inert={!open}>
				<div className={styles.panelInner}>
					<nav className={styles.mobileNav} aria-label={t('a11y.mainNav')}>
						{mainNav.map((item, index) => (
							<Link
								key={item.key}
								href={item.href}
								className={styles.mobileLink}
								onClick={() => setOpen(false)}
							>
								<span className={styles.mobileIndex}>
									{String(index + 1).padStart(2, '0')}
								</span>
								{t(`nav.${item.key}`)}
							</Link>
						))}
					</nav>

					<div className={styles.panelFoot}>
						<a href={site.phoneHref} className="btn btn--primary" onClick={() => setOpen(false)}>
							{site.phone}
							<ArrowIcon />
						</a>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className="link-underline"
							onClick={() => setOpen(false)}
						>
							{site.instagramHandle}
						</a>
						<nav className={styles.panelLocales} aria-label={t('a11y.language')}>
							{routing.locales.map((item) => (
								<Link
									key={item}
									href={pathname || '/'}
									locale={item}
									className={styles.locale}
									data-active={item === locale ? 'true' : 'false'}
									onClick={() => setOpen(false)}
								>
									{localeNames[item].native}
								</Link>
							))}
						</nav>
					</div>
				</div>
			</div>
		</header>
	);
}
