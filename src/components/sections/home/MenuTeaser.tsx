import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import Ticker from '@/components/ui/Ticker';
import Sticker from '@/components/brand/Sticker';
import {PrintStar} from '@/components/brand/Doodles';
import {stripPrintColon} from './labels';
import styles from './MenuTeaser.module.css';

/** Paper kitchen & bar band: food collage in paper frames, sticker tags, red ticker. */
export default async function MenuTeaser() {
	const t = await getTranslations('home.menuTeaser');
	const poster = await getTranslations('poster.menu');
	const homePoster = await getTranslations('poster.home');
	const gallery = await getTranslations('galleryPage');
	const tags = t.raw('tags') as string[];
	const lines = poster.raw('lines') as string[];
	const sectionLabels = homePoster.raw('sectionLabels') as string[];

	return (
		<section className={`band band--paper ${styles.band}`} aria-labelledby="menu-title">
			<span className={styles.watermarkClip} aria-hidden="true">
				<span className={`poster-title poster-title--outline ${styles.watermark}`}>
					{t('kicker')}
				</span>
			</span>

			<Ticker items={tags} tone="red" size="md" className={styles.ticker} />

			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.head}>
					<p className={`label ${styles.label}`}>{stripPrintColon(sectionLabels[2])}</p>
					<h2 id="menu-title" className={`poster-title poster-title--xl ${styles.title}`}>
						{t('title')}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('lead')}</p>
					<div className={styles.tags}>
						{tags.map((tag, index) => (
							<Sticker
								key={tag}
								tone={index % 3 === 0 ? 'red' : index % 3 === 1 ? 'cream' : 'ink'}
								tilt={index % 2 === 0 ? 'left' : 'right'}
								size="sm"
							>
								{tag}
							</Sticker>
						))}
					</div>
				</div>

				<div className={styles.collage}>
					<figure className={`paper-frame paper-frame--taped ${styles.shotBurger}`}>
						<Photo
							image={PAGE.menuBurger}
							alt={gallery('items.5.alt')}
							sizes="(max-width: 900px) 44vw, 17vw"
							className={styles.image}
						/>
					</figure>
					<figure className={`paper-frame ${styles.shotPasta}`}>
						<Photo
							image={PAGE.menuPasta}
							alt={gallery('items.4.alt')}
							sizes="(max-width: 900px) 38vw, 15vw"
							className={styles.image}
						/>
					</figure>
					<figure className={`paper-frame paper-frame--red ${styles.shotDrink}`}>
						<Photo
							image={PAGE.menuDrink}
							alt={gallery('items.7.alt')}
							sizes="(max-width: 900px) 34vw, 12vw"
							className={styles.image}
						/>
					</figure>
					<figure className={`paper-frame paper-frame--small ${styles.shotDessert}`}>
						<Photo
							image={PAGE.menuDessert}
							alt={gallery('items.6.alt')}
							sizes="(max-width: 900px) 30vw, 11vw"
							className={styles.image}
						/>
					</figure>
					<PrintStar size={30} className={styles.star} />
					<p className={`annotation ${styles.caption}`}>{t('caption')}</p>
				</div>

				<div className={styles.footRow}>
					<div className={styles.notes}>
						<p className={`label ${styles.noteLine}`}>{lines[0]}</p>
						<p className={`label ${styles.noteLine}`}>{lines[1]}</p>
						<p className={`mono ${styles.handNote}`}>{poster('note')}</p>
					</div>
					<Link href="/menu" className={`cta-bar ${styles.cta}`}>
						<span className="cta-bar__arrow" aria-hidden="true">
							→
						</span>
						<span className="cta-bar__label">{t('cta')}</span>
						<span className="cta-bar__arrow" aria-hidden="true">
							←
						</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
