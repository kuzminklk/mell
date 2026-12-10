import type {CSSProperties} from 'react';

type BlobWordmarkProps = {
	/** Print colourway. `red` is a red blob for ink bands; use `ink` on red bands. */
	tone?: 'ink' | 'cream' | 'paper' | 'red' | 'outline';
	/** Thin hand-drawn scribble loops inside the letterforms. */
	loops?: boolean;
	/** Tiny spaced M E L L letters printed on the blob. */
	labels?: boolean;
	/** Accessible name. Set to `MELL` (or a localized lockup) for screen readers. */
	label?: string;
	/** Decorative accent next to the accessible wordmark: hides it from AT. */
	decorative?: boolean;
	size?: 'hero' | 'band' | 'accent';
	as?: 'div' | 'span';
	className?: string;
};

/**
 * Blobby MELL wordmark — the v2 centrepiece.
 *
 * Thick capsule strokes with round caps plus swelling circles build four
 * hand-drawn bean letters; thin scribble loops and tiny spaced letter marks
 * turn the lockup into poster material (after the KIKS reference's custom
 * lettering). The letters merge slightly, but M/E/L/L stay legible.
 *
 * The SVG is width-flexible: hero uses the full column, `accent` is a capped
 * inline lockup; put `blob-crop`/`blob-crop--bottom` on a wrapper for the giant
 * cropped footer lockup. The accessible name lives on the wrapper, the SVG is
 * aria-hidden, so an `h1` built around it is still a proper text heading.
 */
export default function BlobWordmark({
	tone = 'ink',
	loops = true,
	labels = true,
	label = 'MELL',
	decorative = false,
	size = 'hero',
	as: Tag = 'div',
	className,
}: BlobWordmarkProps) {
	const colors = TONES[tone];
	const style = {
		'--blob': colors.blob,
		'--blob-loop': colors.loop,
		'--blob-cut': colors.cut,
	} as CSSProperties;

	const accessible = decorative
		? {'aria-hidden': true as const}
		: {role: 'img' as const, 'aria-label': label};

	return (
		<Tag
			className={['blob-wordmark', `blob-wordmark--${size}`, className ?? '']
				.filter(Boolean)
				.join(' ')}
			{...accessible}
		>
			<svg
				viewBox="0 0 1100 380"
				style={style}
				aria-hidden="true"
				focusable="false"
				preserveAspectRatio="xMidYMid meet"
			>
				{tone === 'outline' ? (
					<>
						{LETTERS.map((letter) => (
							<Letter key={letter.id} letter={letter} color="var(--blob)" />
						))}
						{LETTERS.map((letter) => (
							<Letter
								key={`${letter.id}-cut`}
								letter={letter}
								color="var(--blob-cut)"
								scale={1 - OUTLINE_INSET}
							/>
						))}
					</>
				) : (
					LETTERS.map((letter) => (
						<Letter key={letter.id} letter={letter} color="var(--blob)" />
					))
				)}
				{loops ? (
					<g
						fill="none"
						stroke="var(--blob-loop)"
						strokeWidth="4.5"
						strokeLinecap="round"
					>
						{LOOPS.map((path) => (
							<path key={path} d={path} />
						))}
					</g>
				) : null}
				{labels ? (
					<g
						fill="var(--blob-loop)"
						style={{
							fontFamily: 'var(--font-mono)',
							fontSize: '24px',
							letterSpacing: '1px',
						}}
						textAnchor="middle"
					>
						{LETTER_MARKS.map((mark) => (
							<text key={`${mark.x}-${mark.y}`} x={mark.x} y={mark.y}>
								{mark.letter}
							</text>
						))}
					</g>
				) : null}
			</svg>
		</Tag>
	);
}

/* --------------------------------------------------------------------------
   The letterform construction. Each letter is a skeleton path drawn with a
   108-unit round-capped stroke plus a few swelling circles; tiny rotations and
   vertical offsets keep the line hand-made. `scale` shrinks a whole letter
   around its own centre for the outline "cut" pass (0.962 leaves a ~4px ring).
   -------------------------------------------------------------------------- */

const STROKE = 108;
const OUTLINE_INSET = 0.038;

const TONES = {
	ink: {
		blob: 'var(--raw-ink-950)',
		loop: 'var(--paper-sheet)',
		cut: 'var(--bg)',
	},
	cream: {
		blob: 'var(--raw-cream)',
		loop: 'var(--raw-ink-950)',
		cut: 'var(--bg)',
	},
	paper: {
		blob: 'var(--raw-paper)',
		loop: 'var(--raw-ink-950)',
		cut: 'var(--bg)',
	},
	red: {
		blob: 'var(--accent)',
		loop: 'var(--raw-cream-bright)',
		cut: 'var(--bg)',
	},
	outline: {
		blob: 'var(--fg)',
		loop: 'var(--accent)',
		cut: 'var(--bg)',
	},
} as const;

type LetterSpec = {
	id: string;
	rotate: number;
	centerX: number;
	centerY: number;
	offsetY: number;
	path: string;
	bulges: readonly (readonly [number, number, number])[];
};

const LETTERS: readonly LetterSpec[] = [
	{
		id: 'm',
		rotate: -1.5,
		centerX: 230,
		centerY: 210,
		offsetY: 0,
		path: 'M 110 300 L 110 120 L 230 268 L 350 120 L 350 300',
		bulges: [
			[110, 120, 56],
			[350, 120, 56],
			[230, 268, 58],
		],
	},
	{
		id: 'e',
		rotate: 1,
		centerX: 500,
		centerY: 210,
		offsetY: -4,
		path: 'M 560 120 L 440 120 L 440 300 L 560 300 M 440 208 L 540 208',
		bulges: [
			[560, 120, 54],
			[560, 300, 54],
		],
	},
	{
		id: 'l1',
		rotate: -1,
		centerX: 745,
		centerY: 210,
		offsetY: 4,
		path: 'M 680 120 L 680 300 L 810 300',
		bulges: [
			[680, 120, 54],
			[810, 300, 60],
		],
	},
	{
		id: 'l2',
		rotate: 1.5,
		centerX: 925,
		centerY: 210,
		offsetY: -2,
		path: 'M 860 120 L 860 300 L 990 300',
		bulges: [
			[860, 120, 54],
			[990, 300, 60],
		],
	},
];

const LOOPS = [
	'M 78 268 C 22 168, 150 78, 258 120 C 352 158, 336 292, 224 300 C 128 306, 92 216, 168 188',
	'M 402 306 C 366 196, 512 96, 624 152 C 712 198, 632 300, 526 292',
	'M 700 318 C 770 152, 980 108, 1046 202 C 1104 288, 906 368, 784 316',
];

const LETTER_MARKS = [
	{x: 160, y: 180, letter: 'M'},
	{x: 492, y: 150, letter: 'E'},
	{x: 726, y: 180, letter: 'L'},
	{x: 906, y: 180, letter: 'L'},
];

type LetterProps = {
	letter: LetterSpec;
	color: string;
	/** Scale the whole letter around its centre (outline cut pass). */
	scale?: number;
};

function Letter({letter, color, scale = 1}: LetterProps) {
	const outer = `rotate(${letter.rotate} ${letter.centerX} ${letter.centerY}) translate(0 ${letter.offsetY})`;
	const inner =
		scale === 1
			? undefined
			: `translate(${letter.centerX} ${letter.centerY}) scale(${scale}) translate(${-letter.centerX} ${-letter.centerY})`;

	return (
		<g transform={outer}>
			<g transform={inner}>
				<path
					d={letter.path}
					fill="none"
					stroke={color}
					strokeWidth={STROKE}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				{letter.bulges.map(([cx, cy, r]) => (
					<circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={color} />
				))}
			</g>
		</g>
	);
}
