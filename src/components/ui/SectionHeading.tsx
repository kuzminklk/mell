import type {ReactNode} from 'react';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
	/** Small mono label above the title (localized). */
	kicker?: string;
	/** Oversized editorial index, e.g. "01" — printed as a black circle chip. */
	index?: string;
	/** Display title (Oswald poster caps by default). */
	title: ReactNode;
	lead?: ReactNode;
	/** Extra content for the right/bottom column (chips, links, a starburst). */
	aside?: ReactNode;
	/** `start` stacks; `split` puts the lead in a right column; `center` centres. */
	align?: 'start' | 'split' | 'center';
	/** Print misregistration: offset red shadow behind the title. */
	ghost?: boolean;
	id?: string;
	as?: 'h2' | 'h3';
	className?: string;
	titleClassName?: string;
};

/**
 * Shared poster heading: `: LABEL` kicker + numbered chip + condensed display
 * title + optional lead/aside, in the three editorial alignments used across
 * the site. Server component — no client JavaScript needed for headings.
 */
export default function SectionHeading({
	kicker,
	index,
	title,
	lead,
	aside,
	align = 'start',
	ghost = false,
	id,
	as: Tag = 'h2',
	className,
	titleClassName,
}: SectionHeadingProps) {
	const classes = [styles.heading, styles[align], className ?? ''].filter(Boolean).join(' ');
	const hasAside = Boolean(lead) || Boolean(aside);
	const titleClasses = [
		'poster-title',
		styles.title,
		ghost ? 'poster-title--ghost-red' : '',
		titleClassName ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<div className={classes}>
			<div className={styles.main}>
				{index || kicker ? (
					<p className={styles.meta}>
						{index ? <span className={styles.index}>{index}</span> : null}
						{kicker ? <span className="label">{kicker}</span> : null}
					</p>
				) : null}
				<Tag id={id} className={titleClasses}>
					{title}
				</Tag>
			</div>
			{hasAside ? (
				<div className={styles.aside}>
					{lead ? <p className={`poster-lead ${styles.lead}`}>{lead}</p> : null}
					{aside}
				</div>
			) : null}
		</div>
	);
}
