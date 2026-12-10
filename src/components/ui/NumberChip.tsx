import type {ReactNode} from 'react';

type NumberChipProps = {
	n: ReactNode;
	tone?: 'ink' | 'paper' | 'red';
	size?: 'md' | 'lg';
	className?: string;
	/** Hide from assistive tech when the number only repeats visible order. */
	decorative?: boolean;
};

const TONE_CLASS = {
	ink: '',
	paper: 'num-chip--paper',
	red: 'num-chip--red',
} as const;

/**
 * Numbered black circle chip from the poster annotation kit (step flows,
 * ordered lists, room labels). Renders as an inline block so it can sit inside
 * headings or flex rows with leader lines.
 */
export default function NumberChip({
	n,
	tone = 'ink',
	size = 'md',
	className,
	decorative = false,
}: NumberChipProps) {
	const classes = [
		'num-chip',
		TONE_CLASS[tone],
		size === 'lg' ? 'num-chip--lg' : '',
		className ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<span className={classes} aria-hidden={decorative ? 'true' : undefined}>
			{n}
		</span>
	);
}
