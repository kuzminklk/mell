import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {hours} from '@/content/venue';
import {PAGE} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';
import Starburst from '@/components/brand/Starburst';
import Sticker from '@/components/brand/Sticker';
import styles from './VisitBlock.module.css';

/** Opening hours may gain a `closed` flag from the content catalogue. */
type OpeningDay = {open: string; close: string; closed?: boolean};

/** Visit block — address, opening hours, booking phone, Instagram and map links. */
export default async function VisitBlock() {
	const t = await getTranslations('home.visit');
	const visit = await getTranslations('visitPage');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const root = await getTranslations();
	const weekdays = root.raw('weekdays') as string[];
	const closedLabel = common.has('closed') ? common('closed') : '—';
	const week = hours as readonly OpeningDay[];

	return (
		<section id="visit" className={styles.section} aria-labelledby="visit-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.head}>
					<Starburst className={styles.star} size={64} />
					<SectionHeading
						kicker={t('kicker')}
						title={t('title')}
						lead={t('lead')}
						align="split"
						id="visit-title"
						titleClassName={styles.title}
					/>
				</div>

				<div className={styles.grid}>
					<Reveal variant="up" className={`panel ${styles.booking}`}>
						<p className={`mono ${styles.label}`}>{t('bookingLabel')}</p>
						<a href={site.phoneHref} className={styles.phone}>
							{site.phone}
						</a>
						<p className={styles.hint}>{visit('contacts.phoneNote')}</p>
						<a href={site.phoneHref} className={`btn btn--primary ${styles.bookCta}`}>
							{t('bookCta')}
							<ArrowIcon />
						</a>
					</Reveal>

					<Reveal variant="up" delay={80} className={`panel ${styles.hoursPanel}`}>
						<Sticker tone="gold" tilt="left" className={styles.openSticker}>
							{common('openFrom')}
						</Sticker>
						<p className={`mono ${styles.label}`}>{t('hoursLabel')}</p>
						<table className={styles.table}>
							<caption className="sr-only">{t('hoursLabel')}</caption>
							<tbody>
								{week.map((day, index) => (
									<tr key={index} data-closed={day.closed ? 'true' : undefined}>
										<th scope="row">{weekdays[index]}</th>
										<td>
											{day.closed ? closedLabel : `${day.open}—${day.close}`}
										</td>
									</tr>
								))}
							</tbody>
						</table>
						<p className={styles.note}>{visit('hours.note')}</p>
					</Reveal>

					<div className={styles.contacts}>
						<p className={`mono ${styles.label}`}>{t('instagramLabel')}</p>
						<a
							href={site.instagram}
							target="_blank"
							rel="noreferrer"
							className={styles.contactLink}
						>
							{site.instagramHandle}
							<ArrowIcon size={12} />
							<span className="sr-only">{a11y('external')}</span>
						</a>

						<p className={`mono ${styles.label} ${styles.labelSpaced}`}>
							{visit('map.title')}
						</p>
						<a
							href={site.maps.google}
							target="_blank"
							rel="noreferrer"
							className={styles.contactLink}
						>
							{t('mapCta')}
							<ArrowIcon size={12} />
							<span className="sr-only">{a11y('external')}</span>
						</a>
						<a
							href={site.maps.yandex}
							target="_blank"
							rel="noreferrer"
							className={styles.contactLink}
						>
							{t('routeCta')}
							<ArrowIcon size={12} />
							<span className="sr-only">{a11y('external')}</span>
						</a>
					</div>

					<Reveal variant="fade" delay={140} className={styles.figureWrap}>
						<figure className={styles.figure}>
							<span className={styles.tape} aria-hidden="true" />
							<Photo
								image={PAGE.visitEntrance}
								alt={visit('address.note')}
								sizes="(max-width: 900px) 40vw, 13vw"
								tone="warm"
								className={styles.image}
							/>
						</figure>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
