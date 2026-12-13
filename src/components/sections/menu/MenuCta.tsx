import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Stamp from '@/components/brand/Stamp';
import styles from './MenuCta.module.css';

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Closing paper band: the honest "full menu in the room" note and one oxblood CTA. */
export default async function MenuCta() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const common = await getTranslations('common');

	return (
		<section
			className={`band band--paper band--calm ${styles.section}`}
			aria-labelledby="menu-cta-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<h2 id="menu-cta-title" className={`poster-title ${styles.title}`}>
						{t('aside.title')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('aside.text')}</p>
					<p className={`smallprint ${styles.note}`}>{t('note')}</p>
				</div>

				<div className={styles.action}>
					<Stamp tone="ink" className={styles.stamp}>
						{labelText(poster('note'))}
					</Stamp>
					<CtaBar href={site.phoneHref} tone="red" className={styles.cta}>
						{t('cta')}
					</CtaBar>
					<a href={site.phoneHref} className={`fact ${styles.phone}`}>
						{site.phone}
					</a>
					<p className={`typewriter ${styles.priceNote}`}>{common('priceNote')}</p>
				</div>
			</div>
		</section>
	);
}
