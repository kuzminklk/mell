type MellMarkProps = {
	size?: number;
	className?: string;
	/** Decorative when the accessible brand name is rendered next to it. */
	decorative?: boolean;
	/** Ball finish: billiard red (default), tungsten gold or plain cream. */
	tone?: 'red' | 'gold' | 'cream';
};

const TONES = {
	red: {
		ball: 'var(--accent)',
		mark: 'var(--accent-contrast)',
		ring: 'var(--accent-contrast)',
	},
	gold: {
		ball: 'var(--gold)',
		mark: 'var(--gold-contrast)',
		ring: 'var(--gold-contrast)',
	},
	cream: {
		ball: 'var(--raw-cream)',
		mark: 'var(--raw-ink-950)',
		ring: 'var(--raw-ink-950)',
	},
} as const;

/**
 * The Mell ball mark — a billiard ball with a cream "M" cut into it.
 *
 * The ball is the wordmark's counterweight: red felt at the header, gold on
 * paper or inverted panels. It reads from 16px (favicon, public/brand copies
 * are generated from the same path data in scripts/generate-brand-assets.py)
 * up to any size. Decorative by default because the wordmark sits next to it.
 */
export default function MellMark({
	size = 36,
	className,
	decorative = true,
	tone = 'red',
}: MellMarkProps) {
	const colors = TONES[tone];

	return (
		<svg
			className={className}
			width={size}
			height={size}
			viewBox="0 0 48 48"
			role={decorative ? undefined : 'img'}
			aria-hidden={decorative ? 'true' : undefined}
			aria-label={decorative ? undefined : 'Mell'}
			focusable="false"
		>
			<circle cx="24" cy="24" r="22" fill={colors.ball} />
			{/* Chalk-dust rim and a soft highlight arc keep the ball from reading flat. */}
			<circle
				cx="24"
				cy="24"
				r="17.4"
				fill="none"
				stroke={colors.ring}
				strokeOpacity="0.3"
				strokeWidth="0.8"
			/>
			<path
				d="M12.5 17.5a14.5 14.5 0 0 1 18-5.4"
				fill="none"
				stroke={colors.ring}
				strokeOpacity="0.22"
				strokeLinecap="round"
				strokeWidth="1.4"
			/>
			<path
				d="M14 31V17.5l10 10 10-10V31"
				fill="none"
				stroke={colors.mark}
				strokeLinejoin="miter"
				strokeLinecap="square"
				strokeWidth="3.2"
			/>
		</svg>
	);
}
