import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Starburst from '@/components/brand/Starburst';
import Note from '@/components/brand/Note';
import styles from './MenuNote.module.css';

/** The honest price note and the table-booking call-to-action. */
export default async function MenuNote() {
	const t = await getTranslations('menuPage');
	const common = await getTranslations('common');

	return (
		<section
			className={`section ${styles.section}`}
			aria-labelledby="menu-note-title"
			id="menu-note"
		>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('hero.kicker')}</p>
					<h2 id="menu-note-title" className="display-title">
						{t('aside.title')}
					</h2>
					<p className={`lead ${styles.lead}`}>{t('aside.text')}</p>
					<Note tone="muted" rotate="left" className={styles.note}>
						{t('note')}
					</Note>
				</div>

				<div className={styles.panel}>
					<p className={styles.price}>{common('priceNote')}</p>
					<a href={site.phoneHref} className="btn btn--primary">
						{t('cta')}
						<ArrowIcon />
					</a>
					<a href={site.phoneHref} className={`mono ${styles.phone}`}>
						{site.phone}
					</a>
					<Starburst className={styles.star} size={52} />
				</div>
			</div>
		</section>
	);
}
