import {getTranslations} from 'next-intl/server';
import Starburst from '@/components/brand/Starburst';
import Note from '@/components/brand/Note';
import styles from './PlayFootball.module.css';

type Fact = {label: string; value: string};

/** Table-football block, inverted onto cream paper for a mid-page collage break. */
export default async function PlayFootball() {
	const t = await getTranslations('play');
	const facts = t.raw('football.facts') as Fact[];

	return (
		<section
			id="football"
			className={`section surface-paper ${styles.section}`}
			aria-labelledby="play-football-title"
		>
			<span className={styles.watermark} aria-hidden="true">
				{t('football.num')}
			</span>
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="kicker">{t('football.kicker')}</p>
					<div className={styles.heading}>
						<span className={styles.index} aria-hidden="true">
							{t('football.num')}
						</span>
						<h2 id="play-football-title" className="display-title">
							{t('football.title')}
						</h2>
					</div>
					<p className={`lead ${styles.lead}`}>{t('football.lead')}</p>
					<Note tone="muted" rotate="left" className={styles.note}>
						{t('football.note')}
					</Note>
				</div>

				<div className={styles.board}>
					<span className={styles.ball} aria-hidden="true">
						{t('football.num')}
					</span>
					<dl className={styles.facts}>
						{facts.map((fact) => (
							<div key={fact.label} className={styles.fact}>
								<dt className="mono">{fact.label}</dt>
								<dd className={styles.factValue}>{fact.value}</dd>
							</div>
						))}
					</dl>
					<Starburst className={styles.star} size={44} />
				</div>
			</div>
		</section>
	);
}
