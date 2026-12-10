type DoodleArrowProps = {
	/**
	 * `loop` = scribble loop opening into a right arrow (default);
	 * `curve` = long hand-drawn curve down-right; `hook` = short hooked arrow.
	 */
	variant?: 'loop' | 'curve' | 'hook';
	/** Point the other way (mirrors the drawing). */
	flip?: boolean;
	size?: number;
	strokeWidth?: number;
	className?: string;
};

/**
 * Hand-drawn loop arrow from the poster annotation kit. Thin round-capped
 * stroke in `currentColor`, decorative (`aria-hidden`). Set colour with a token
 * on the wrapper/class, e.g. `className="doodle-ink"` or `text-[var(--fg)]`.
 */
export function DoodleArrow({
	variant = 'loop',
	flip = false,
	size = 120,
	strokeWidth = 3,
	className,
}: DoodleArrowProps) {
	const paths = ARROWS[variant];
	const classes = ['doodle', 'doodle-arrow', className ?? ''].filter(Boolean).join(' ');

	return (
		<svg
			className={classes}
			width={size}
			height={(size * 140) / 240}
			viewBox="0 0 240 140"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			style={{overflow: 'visible'}}
		>
			<g transform={flip ? 'translate(240 0) scale(-1 1)' : undefined}>
				<path d={paths.body} />
				<path d={paths.head} />
			</g>
		</svg>
	);
}

const ARROWS = {
	loop: {
		body: 'M 38 116 C 4 92, 22 46, 62 54 C 102 62, 86 120, 46 112 C 92 52, 168 22, 224 50',
		head: 'M 200 28 L 226 48 L 196 62',
	},
	curve: {
		body: 'M 14 18 C 22 88, 104 132, 212 92',
		head: 'M 186 78 L 214 92 L 184 110',
	},
	hook: {
		body: 'M 20 106 C 52 70, 96 60, 150 72',
		head: 'M 130 54 L 154 72 L 128 86',
	},
} as const;

type ScribbleProps = {
	variant?: 'underline' | 'double' | 'circle';
	/** Rendered width in pixels; height follows the aspect ratio. */
	size?: number;
	strokeWidth?: number;
	className?: string;
};

/** Hand-drawn underline or circling scribble for annotated poster copy. */
export function Scribble({
	variant = 'underline',
	size = 220,
	strokeWidth = 3,
	className,
}: ScribbleProps) {
	const height = variant === 'circle' ? size * 0.42 : size * 0.12;
	const classes = ['doodle', 'doodle-scribble', className ?? ''].filter(Boolean).join(' ');

	return (
		<svg
			className={classes}
			width={size}
			height={height}
			viewBox="0 0 220 90"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			style={{overflow: 'visible'}}
		>
			{variant === 'circle' ? (
				<>
					<ellipse cx="110" cy="44" rx="102" ry="36" transform="rotate(-3 110 44)" />
					<path d="M 18 56 C 44 76, 168 78, 202 50" opacity="0.7" />
				</>
			) : variant === 'double' ? (
				<>
					<path d="M 4 38 C 40 18, 84 52, 126 30 C 158 14, 190 36, 216 24" />
					<path d="M 12 58 C 52 40, 96 68, 140 48 C 172 34, 198 50, 214 44" />
				</>
			) : (
				<path d="M 4 44 C 44 16, 100 66, 144 34 C 178 10, 200 34, 216 28" />
			)}
		</svg>
	);
}

type PaperclipProps = {
	size?: number;
	className?: string;
};

/** Small paperclip doodle for pinned notes and tear-sheets. */
export function Paperclip({size = 34, className}: PaperclipProps) {
	const classes = ['doodle', 'doodle-paperclip', className ?? ''].filter(Boolean).join(' ');

	return (
		<svg
			className={classes}
			width={size}
			height={size * 2.6}
			viewBox="0 0 60 160"
			fill="none"
			stroke="currentColor"
			strokeWidth="3"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M 42 128 L 42 34 C 42 10, 16 10, 16 34 L 16 116 C 16 148, 54 148, 54 116 L 54 46" />
		</svg>
	);
}

/** Eight-point print star used in tickers and small sparkles. */
export function PrintStar({size = 14, className}: {size?: number; className?: string}) {
	return (
		<svg
			className={['doodle', 'doodle-star', className ?? ''].filter(Boolean).join(' ')}
			width={size}
			height={size}
			viewBox="0 0 20 20"
			aria-hidden="true"
			focusable="false"
		>
			<path
				d="M 10 0 L 12.2 7.8 L 20 10 L 12.2 12.2 L 10 20 L 7.8 12.2 L 0 10 L 7.8 7.8 Z"
				fill="currentColor"
			/>
		</svg>
	);
}
