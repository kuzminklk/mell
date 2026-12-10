import {getTranslations} from 'next-intl/server';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import Note from '@/components/brand/Note';
import styles from './PlayPs5.module.css';

type Fact = {label: string; value: string};
type GalleryItem = {alt: string; caption: string};

/** PlayStation 5 block: games, couch set-up and booking facts next to a controller photograph. */
export default async function PlayPs5() {
	const t = await getTranslations('play');
	const galleryPage = await getTranslations('galleryPage');
	const facts = t.raw('ps5.facts') as Fact[];
	const games = t.raw('ps5.games') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];
	const photo = items[8];

	return (
		<section id="ps5" className={`section ${styles.section}`} aria-labelledby="play-ps5-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.media}>
					<Photo
						image={PAGE.playPs5}
						alt={photo.alt}
						sizes="(max-width: 900px) 92vw, 42vw"
						frame="gold"
						tilt="left"
						caption={photo.caption}
						grain
						className={styles.photo}
					/>
					<Sticker tone="red" tilt="right" className={styles.sticker}>
						PS5
					</Sticker>
					<Starburst className={styles.star} size={62} variant="sparkle" />
				</div>

				<div className={styles.copy}>
					<p className="kicker">{t('ps5.kicker')}</p>
					<div className={styles.heading}>
						<span className={`numeral numeral--red ${styles.index}`} aria-hidden="true">
							{t('ps5.num')}
						</span>
						<h2 id="play-ps5-title" className="display-title">
							{t('ps5.title')}
						</h2>
					</div>
					<p className={`lead ${styles.lead}`}>{t('ps5.lead')}</p>

					<div className={styles.games}>
						<p className={`mono ${styles.gamesLabel}`}>{t('ps5.gamesLabel')}</p>
						<ul className={styles.gameList}>
							{games.map((game) => (
								<li key={game} className={`tag tag--gold ${styles.game}`}>
									{game}
								</li>
							))}
						</ul>
					</div>

					<dl className={styles.facts}>
						{facts.map((fact) => (
							<div key={fact.label} className={styles.fact}>
								<dt className="mono">{fact.label}</dt>
								<dd className={styles.factValue}>{fact.value}</dd>
							</div>
						))}
					</dl>
					<Note tone="gold" className={styles.note}>
						{t('ps5.note')}
					</Note>
				</div>
			</div>
		</section>
	);
}
