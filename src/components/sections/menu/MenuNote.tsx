import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import CtaBar from '@/components/ui/CtaBar';
import Sticker from '@/components/brand/Sticker';
import BlobWordmark from '@/components/brand/BlobWordmark';
import Starburst from '@/components/brand/Starburst';
import styles from './MenuNote.module.css';

/** Splits a title so the last word can be printed as an outline counterword. */
const splitTitle = (title: string): [string, string] => {
	const words = title.trim().split(' ');
	const tail = words.length > 1 ? words.pop() : undefined;
	return [words.join(' '), tail ?? title.trim()];
};

const labelText = (value: string) => value.replace(/^:\s*/, '');

/** Honest menu note on ink: full menu and prices are in the room, not on the site. */
export default async function MenuNote() {
	const t = await getTranslations('menuPage');
	const poster = await getTranslations('poster.menu');
	const common = await getTranslations('common');

	const lines = poster.raw('lines') as string[];

	const [headWord, tailWord] = splitTitle(t('aside.title'));

	return (
		<section
			id="menu-note"
			className={`band band--ink ${styles.section}`}
			aria-labelledby="menu-note-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.copy}>
					<p className="label">{labelText(poster('note'))}</p>
					<h2
						id="menu-note-title"
						className={`poster-title poster-title--xl ${styles.title}`}
					>
						{headWord ? (
							<>
								{headWord} <span className="poster-title--outline">{tailWord}</span>
							</>
						) : (
							tailWord
						)}
					</h2>
					<p className={`poster-lead ${styles.lead}`}>{t('aside.text')}</p>
					<p className={`smallprint ${styles.small}`}>{t('note')}</p>

					<BlobWordmark
						size="accent"
						tone="cream"
						decorative
						labels={false}
						className={styles.blob}
					/>
				</div>

				<div className={styles.side}>
					<Sticker tone="red" tilt="right" size="lg" className={styles.sticker}>
						{lines[1]}
					</Sticker>
					<p className={`fact ${styles.price}`}>{common('priceNote')}</p>
					<CtaBar href={site.phoneHref} tone="red" className={styles.cta}>
						{t('cta')}
					</CtaBar>
					<a href={site.phoneHref} className={`fact ${styles.phone}`}>
						{site.phone}
					</a>
					<p className={`annotation ${styles.hand}`}>{common('bookHint')}</p>
				</div>
			</div>
			<Starburst variant="spiked" outline className={styles.star} size={210} />
		</section>
	);
}
