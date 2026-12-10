import type {ReactNode} from 'react';

type ArrowDirection = 'left' | 'right' | 'down-left' | 'down-right' | 'none';

type NoteProps = {
	children: ReactNode;
	/** Ink annotations read gold by default; red marks calls to action. */
	tone?: 'gold' | 'red' | 'cream' | 'muted';
	/** Hand-drawn arrow pointing from the note to what it annotates. */
	arrow?: ArrowDirection;
	rotate?: 'none' | 'left' | 'right';
	as?: 'p' | 'span' | 'div';
	className?: string;
};

const ARROW_PATH: Record<Exclude<ArrowDirection, 'none'>, string> = {
	right: 'M2 18C16 4 34 22 58 10',
	left: 'M2 18C16 4 34 22 58 10',
	'down-right': 'M3 3C8 16 24 22 40 19',
	'down-left': 'M3 3C8 16 24 22 40 19',
};

const ARROW_HEAD: Record<Exclude<ArrowDirection, 'none'>, string> = {
	right: 'M49 4 59 10 48 16',
	left: 'M49 4 59 10 48 16',
	'down-right': 'M33 14 41 19 34 25',
	'down-left': 'M33 14 41 19 34 25',
};

const TONE_CLASS = {
	gold: 'note--gold',
	red: 'note--red',
	cream: 'note--cream',
	muted: 'note--muted',
} as const;

const ROTATE_CLASS = {
	none: '',
	left: 'note--rotate-left',
	right: 'note--rotate-right',
} as const;

/**
 * Handwritten annotation in Caveat, optionally with a drawn arrow. Use it for
 * the collage's marginalia ("до утра", "стол у окна") — one thought at a time,
 * never for body copy. The arrow is decorative; the note text stays readable.
 */
export default function Note({
	children,
	tone = 'gold',
	arrow = 'none',
	rotate = 'none',
	as: Tag = 'p',
	className,
}: NoteProps) {
	const classes = ['note', TONE_CLASS[tone], ROTATE_CLASS[rotate], className ?? '']
		.filter(Boolean)
		.join(' ');
	const flipped = arrow === 'left' || arrow === 'down-left';

	return (
		<Tag className={classes}>
			{arrow !== 'none' && arrow !== 'down-right' && arrow !== 'down-left' ? (
				<svg
					className={flipped ? 'note__arrow note__arrow--flip' : 'note__arrow'}
					width="51"
					height="20"
					viewBox="0 0 60 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<path d={ARROW_PATH[arrow]} />
					<path d={ARROW_HEAD[arrow]} />
				</svg>
			) : null}
			<span>{children}</span>
			{arrow === 'down-right' || arrow === 'down-left' ? (
				<svg
					className={flipped ? 'note__arrow note__arrow--flip' : 'note__arrow'}
					width="41"
					height="26"
					viewBox="0 0 44 28"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<path d={ARROW_PATH[arrow]} />
					<path d={ARROW_HEAD[arrow]} />
				</svg>
			) : null}
		</Tag>
	);
}
