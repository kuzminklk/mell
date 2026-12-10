import type {ReactNode} from 'react';

type StickerProps = {
	children: ReactNode;
	tone?: 'gold' | 'red' | 'cream' | 'ink';
	tilt?: 'left' | 'right' | 'none';
	className?: string;
};

const TONE_CLASS = {
	gold: '',
	red: 'sticker--red',
	cream: 'sticker--cream',
	ink: 'sticker--ink',
} as const;

const TILT_CLASS = {
	left: 'sticker--tilt-left',
	right: 'sticker--tilt-right',
	none: 'sticker--flat',
} as const;

/**
 * Flat paper sticker chip for collage annotations — a mono label with a
 * coloured stock and a slight rotation. Pair with `.sticker` CSS anywhere a
 * component is overkill; this wrapper adds tone/tilt props and keeps markup
 * tidy in sections.
 */
export default function Sticker({children, tone = 'gold', tilt = 'none', className}: StickerProps) {
	const classes = ['sticker', TONE_CLASS[tone], TILT_CLASS[tilt], className ?? '']
		.filter(Boolean)
		.join(' ');

	return <span className={classes}>{children}</span>;
}
