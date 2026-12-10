import type {ReactNode} from 'react';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
	/** Small mono label above the title (localized). */
	kicker?: string;
	/** Oversized editorial index, e.g. "01". */
	index?: string;
	/** Display title. Ignored when the section renders its own `h2` elsewhere. */
	title: ReactNode;
	lead?: ReactNode;
	/** Extra content for the right/bottom column (chips, links, a starburst). */
	aside?: ReactNode;
	/** `start` stacks; `split` puts the lead in a right column; `center` centres. */
	align?: 'start' | 'split' | 'center';
	id?: string;
	as?: 'h2' | 'h3';
	className?: string;
	titleClassName?: string;
};

/**
 * Shared section heading: kicker + oversized display title + optional lead and
 * aside, in the three editorial alignments used across the site. Server
 * component — no client JavaScript needed for headings.
 */
export default function SectionHeading({
	kicker,
	index,
	title,
	lead,
	aside,
	align = 'start',
	id,
	as: Tag = 'h2',
	className,
	titleClassName,
}: SectionHeadingProps) {
	const classes = [styles.heading, styles[align], className ?? ''].filter(Boolean).join(' ');
	const hasAside = Boolean(lead) || Boolean(aside);

	return (
		<div className={classes}>
			<div className={styles.main}>
				{index || kicker ? (
					<p className={styles.meta}>
						{index ? <span className={styles.index}>{index}</span> : null}
						{kicker ? <span className="kicker kicker--plain">{kicker}</span> : null}
					</p>
				) : null}
				<Tag id={id} className={`display-title ${styles.title} ${titleClassName ?? ''}`}>
					{title}
				</Tag>
			</div>
			{hasAside ? (
				<div className={styles.aside}>
					{lead ? <p className={`lead ${styles.lead}`}>{lead}</p> : null}
					{aside}
				</div>
			) : null}
		</div>
	);
}
