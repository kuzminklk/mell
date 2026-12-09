type StarburstProps = {
	size?: number;
	className?: string;
	/** Number of spikes on the starburst. */
	spikes?: number;
};

/**
 * Hand-drawn-feeling starburst mark from the collage language.
 * Decorative only; always rendered `aria-hidden`.
 */
export default function Starburst({size = 56, className, spikes = 12}: StarburstProps) {
	const points: string[] = [];
	const outer = 20;
	const inner = 7.2;
	for (let index = 0; index < spikes * 2; index += 1) {
		const radius = index % 2 === 0 ? outer : inner;
		const angle = (Math.PI * index) / spikes - Math.PI / 2;
		points.push(
			`${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`,
		);
	}
	return (
		<svg
			className={className}
			width={size}
			height={size}
			viewBox="0 0 40 40"
			aria-hidden="true"
			focusable="false"
		>
			<polygon points={points.join(' ')} fill="currentColor" />
		</svg>
	);
}
