type MellMarkProps = {
	size?: number;
	className?: string;
	/** Decorative when the accessible brand name is rendered next to it. */
	decorative?: boolean;
};

/**
 * The Mell ball mark — a red billiard ball with a cream "M".
 * A compact SVG that works at favicon size and as the header emblem.
 */
export default function MellMark({size = 36, className, decorative = true}: MellMarkProps) {
	return (
		<svg
			className={className}
			width={size}
			height={size}
			viewBox="0 0 40 40"
			role={decorative ? undefined : 'img'}
			aria-hidden={decorative ? 'true' : undefined}
			aria-label={decorative ? undefined : 'Mell'}
			focusable="false"
		>
			<circle cx="20" cy="20" r="19" fill="var(--accent, #d8232f)" />
			<circle cx="20" cy="20" r="15.5" fill="none" stroke="rgba(244,235,221,0.35)" />
			<path
				d="M11.5 26V14l8.5 8.5L28.5 14v12"
				fill="none"
				stroke="var(--raw-cream-bright, #fff8ec)"
				strokeWidth="3"
				strokeLinecap="square"
				strokeLinejoin="miter"
			/>
		</svg>
	);
}
