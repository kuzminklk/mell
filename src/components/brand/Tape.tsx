import type {ReactNode} from 'react';

type TapeProps = {
	children: ReactNode;
	tone?: 'cream' | 'gold' | 'red' | 'ink';
	/** Default tilts left; `right` or `none` override it. */
	tilt?: 'left' | 'right' | 'none';
	className?: string;
	/** Set when the label is decoration only; tape text is readable by default. */
	decorative?: boolean;
};

const TONE_CLASS = {
	cream: '',
	gold: 'tape--gold',
	red: 'tape--red',
	ink: 'tape--ink',
} as const;

const TILT_CLASS = {
	left: '',
	right: 'tape--tilt-right',
	none: 'tape--tilt-none',
} as const;

/**
 * Torn paper tape — a strip of label stock stuck over a photo or heading.
 * Use sparingly: one or two per viewport, always with a short Latin or
 * localized label (e.g. the venue's own "18+" or a service tag).
 */
export default function Tape({
	children,
	tone = 'cream',
	tilt = 'left',
	className,
	decorative = false,
}: TapeProps) {
	const classes = ['tape', TONE_CLASS[tone], TILT_CLASS[tilt], className ?? '']
		.filter(Boolean)
		.join(' ');

	return (
		<span className={classes} aria-hidden={decorative ? 'true' : undefined}>
			{children}
		</span>
	);
}
