import type {ReactNode} from 'react';

type StickerProps = {
	children: ReactNode;
	/** `cream` is the default paper chip; `outline` is border-only. */
	tone?: 'cream' | 'ink' | 'red' | 'gold' | 'outline';
	tilt?: 'left' | 'right' | 'none';
	size?: 'sm' | 'md' | 'lg';
	className?: string;
};

const TONE_CLASS = {
	cream: '',
	ink: 'sticker--ink',
	red: 'sticker--red',
	gold: 'sticker--gold',
	outline: 'sticker--outline',
} as const;

const TILT_CLASS = {
	left: 'sticker--tilt-left',
	right: 'sticker--tilt-right',
	none: 'sticker--flat',
} as const;

const SIZE_CLASS = {
	sm: 'sticker--sm',
	md: '',
	lg: 'sticker--lg',
} as const;

/**
 * Paper sticker chip from the poster kit: paper stock, 1px ink border, mono
 * uppercase label, optional rotation. Use it for annotations ("18+", "БРОНЬ",
 * ": НОВОЕ") stuck over photos, headings and table cells — not for navigation.
 * The accessible text stays readable (no aria-hidden), so keep labels short.
 */
export default function Sticker({
	children,
	tone = 'cream',
	tilt = 'left',
	size = 'md',
	className,
}: StickerProps) {
	const classes = [
		'sticker',
		TONE_CLASS[tone],
		TILT_CLASS[tilt],
		SIZE_CLASS[size],
		className ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return <span className={classes}>{children}</span>;
}
