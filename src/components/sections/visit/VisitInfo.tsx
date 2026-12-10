import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import {hours} from '@/content/venue';
import {GALLERY} from '@/content/media';
import Photo from '@/components/ui/Photo';
import ArrowIcon from '@/components/ui/ArrowIcon';
import Note from '@/components/brand/Note';
import Starburst from '@/components/brand/Starburst';
import styles from './VisitInfo.module.css';

type Hours = {title: string; note: string};
type Address = {title: string; text: string; note: string};
type Contacts = {title: string; phoneLabel: string; instagramLabel: string; phoneNote: string};
type GalleryItem = {alt: string; caption: string};

/** Address, opening-hours table and contact channels — the practical heart of /visit. */
export default async function VisitInfo() {
	const t = await getTranslations('visitPage');
	const common = await getTranslations('common');
	const a11y = await getTranslations('a11y');
	const all = await getTranslations();
	const galleryPage = await getTranslations('galleryPage');

	const address = t.raw('address') as Address;
	const hoursBlock = t.raw('hours') as Hours;
	const contacts = t.raw('contacts') as Contacts;
	const weekdays = all.raw('weekdays') as string[];
	const items = galleryPage.raw('items') as GalleryItem[];
	// Defensive until the `common.closed` key lands in every catalogue.
	const closedLabel = common.has('closed') ? common('closed') : '—';

	return (
		<section id="info" className={`section ${styles.section}`} aria-label={t('hero.kicker')}>
			<div className={`container ${styles.grid}`}>
				<article className={styles.address} aria-labelledby="visit-address-title">
					<h2 id="visit-address-title" className="display-title">
						{address.title}
					</h2>
					<p className={styles.addressText}>{address.text}</p>
					<Note tone="muted" rotate="left" className={styles.addressNote}>
						{address.note}
					</Note>
					<div className={styles.addressFoot}>
						<a
							href={site.maps.google}
							target="_blank"
							rel="noreferrer"
							className="btn btn--ghost btn--small"
						>
							{common('routeCta')}
							<ArrowIcon size={12} />
							<span className="sr-only"> ({a11y('external')})</span>
						</a>
					</div>
					<Starburst className={styles.addressStar} size={54} variant="sparkle" />
				</article>

				<article className={styles.hours} aria-labelledby="visit-hours-title">
					<h2 id="visit-hours-title" className="display-title">
						{hoursBlock.title}
					</h2>
					<table className={styles.table}>
						<caption className="sr-only">{hoursBlock.title}</caption>
						<tbody>
							{hours.map((day, index) => {
								const closed = day.closed === true;

								return (
									<tr
										key={weekdays[index]}
										data-late={
											!closed && day.close < day.open ? 'true' : undefined
										}
										data-closed={closed ? 'true' : undefined}
									>
										<th scope="row" className="mono">
											{weekdays[index]}
										</th>
										<td>
											{closed ? (
												<span className={styles.closed}>{closedLabel}</span>
											) : (
												<>
													<time dateTime={day.open}>{day.open}</time>
													<span
														className={styles.dash}
														aria-hidden="true"
													>
														—
													</span>
													<time dateTime={day.close}>{day.close}</time>
												</>
											)}
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
					<p className={styles.hoursNote}>{hoursBlock.note}</p>
					<p className={`mono ${styles.openFrom}`}>{common('openFrom')}</p>
				</article>

				<article className={styles.contacts} aria-labelledby="visit-contacts-title">
					<div className={styles.contactsCopy}>
						<h2 id="visit-contacts-title" className="display-title">
							{contacts.title}
						</h2>
						<dl className={styles.contactList}>
							<div className={styles.contactRow}>
								<dt className="mono">{contacts.phoneLabel}</dt>
								<dd>
									<a href={site.phoneHref} className={styles.contactLink}>
										{site.phone}
									</a>
								</dd>
							</div>
							<div className={styles.contactRow}>
								<dt className="mono">{contacts.instagramLabel}</dt>
								<dd>
									<a
										href={site.instagram}
										target="_blank"
										rel="noreferrer"
										className={styles.contactLink}
									>
										{site.instagramHandle}
										<span className="sr-only"> ({a11y('external')})</span>
									</a>
								</dd>
							</div>
						</dl>
						<Note tone="gold" rotate="right" className={styles.contactNote}>
							{contacts.phoneNote}
						</Note>
					</div>
					<figure className={styles.venueShot}>
						<Photo
							image={GALLERY[2]}
							alt={items[2].alt}
							sizes="(max-width: 900px) 46vw, 15vw"
							frame="red"
							tilt="right"
							caption={items[2].caption}
							className={styles.venuePhoto}
						/>
					</figure>
				</article>
			</div>
		</section>
	);
}
