import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import ArrowIcon from '@/components/ui/ArrowIcon';
import styles from './not-found.module.css';

export default async function NotFound() {
	const t = await getTranslations('notFound');

	return (
		<section className={styles.page}>
			<div className={`container ${styles.inner}`}>
				<p className="kicker">404</p>
				<h1 className={styles.title}>{t('title')}</h1>
				<p className={styles.text}>{t('text')}</p>
				<Link href="/" className="btn btn--primary">
					{t('cta')}
					<ArrowIcon />
				</Link>
			</div>
		</section>
	);
}
