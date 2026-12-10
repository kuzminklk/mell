type StarburstProps = {
	size?: number;
	className?: string;
	/** Number of spikes on the `burst` variant. */
	spikes?: number;
	/**
	 * `burst`      — irregular many-point explosion (default, collage staple);
	 * `sparkle`    — four long points and four short ones, like a chalk sparkle;
	 * `rays`       — fine sunburst, for photo corners and price arrows.
	 */
	variant?: 'burst' | 'sparkle' | 'rays';
};

/** Deterministic hand-drawn jitter: no Math.random, so server and client agree. */
function jitter(index: number, salt: number, amount: number): number {
	return 1 + amount * Math.sin(index * 2.37 + salt);
}

function burstPoints(spikes: number): string[] {
	const points: string[] = [];
	for (let index = 0; index < spikes * 2; index += 1) {
		const isOuter = index % 2 === 0;
		const radius = isOuter ? 20 * jitter(index, 1.1, 0.07) : 7.2 * jitter(index, 2.6, 0.16);
		const angle = (Math.PI * index) / spikes - Math.PI / 2;
		points.push(
			`${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`,
		);
	}
	return points;
}

function sparklePoints(): string[] {
	const points: string[] = [];
	const long = [20, 18.4, 20, 18.4, 20, 18.4, 20, 18.4];
	const short = [7.4, 7.9, 7.2, 7.7, 7.3, 7.8, 7.5, 7.6];
	for (let index = 0; index < 8; index += 1) {
		const isLong = index % 2 === 0;
		const radius = isLong ? long[index] : short[index];
		const angle = (Math.PI * index) / 4 - Math.PI / 2;
		points.push(
			`${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`,
			`${(20 + 2.3 * Math.cos(angle + Math.PI / 8)).toFixed(2)} ${(20 + 2.3 * Math.sin(angle + Math.PI / 8)).toFixed(2)}`,
		);
	}
	return points;
}

function rayPoints(spikes: number): string[] {
	const points: string[] = [];
	for (let index = 0; index < spikes * 2; index += 1) {
		const radius = index % 2 === 0 ? 20 : 1.4;
		const angle = (Math.PI * index) / spikes - Math.PI / 2;
		points.push(
			`${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`,
		);
	}
	return points;
}

/**
 * Hand-drawn-feeling starburst from the collage language. Always decorative
 * (aria-hidden) — pair it with real copy, never as the only content. Colour
 * comes from `currentColor`, so set it with a token on the wrapper/class.
 */
export default function Starburst({
	size = 56,
	className,
	spikes = 12,
	variant = 'burst',
}: StarburstProps) {
	const points =
		variant === 'sparkle'
			? sparklePoints()
			: variant === 'rays'
				? rayPoints(spikes)
				: burstPoints(spikes);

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
