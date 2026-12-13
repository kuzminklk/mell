type StarburstProps = {
	size?: number;
	className?: string;
	/** Number of spikes on the `burst`, `rays` and `spiked` variants. */
	spikes?: number;
	/**
	 * `burst`   — irregular many-point explosion (v1 default);
	 * `sparkle` — four long points and four short ones;
	 * `rays`    — fine sunburst;
	 * `spiked`  — long thin alternating print star (v2 poster default);
	 * `rough`   — hand-drawn five-point cut-out star (the ONE v3 ornament).
	 */
	variant?: 'burst' | 'sparkle' | 'rays' | 'spiked' | 'rough';
	/** Draw the silhouette as a hairline outline instead of a fill. */
	outline?: boolean;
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

/** Hand-cut five-point star: uneven spikes, like scissors-cut paper. */
function roughPoints(): string[] {
	const points: string[] = [];
	const spikes = [
		{angle: -90, outer: 20},
		{angle: -18, outer: 16.5},
		{angle: 54, outer: 18.8},
		{angle: 126, outer: 16},
		{angle: 198, outer: 18.2},
	];
	for (const [index, spike] of spikes.entries()) {
		const outerAngle = (spike.angle * Math.PI) / 180;
		points.push(
			`${(20 + spike.outer * Math.cos(outerAngle)).toFixed(2)} ${(20 + spike.outer * Math.sin(outerAngle)).toFixed(2)}`,
		);
		const next = spikes[(index + 1) % spikes.length];
		const innerAngle = (((spike.angle + next.angle) / 2) * Math.PI) / 180;
		const inner = 4.6 + Math.sin(index * 2.1) * 1.1;
		points.push(
			`${(20 + inner * Math.cos(innerAngle)).toFixed(2)} ${(20 + inner * Math.sin(innerAngle)).toFixed(2)}`,
		);
	}
	return points;
}

/** Long thin alternating spikes with a tiny core — the reference's light-blue star. */
function spikedPoints(spikes: number): string[] {
	const points: string[] = [];
	for (let index = 0; index < spikes * 2; index += 1) {
		const isOuter = index % 2 === 0;
		const radius = isOuter
			? 20 * jitter(index, 0.7, 0.12)
			: 20 * 0.62 * jitter(index, 2.1, 0.1);
		const angle = (Math.PI * index) / spikes - Math.PI / 2;
		points.push(
			`${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`,
		);
	}
	return points;
}

/**
 * Hand-drawn starburst / sparkle from the collage kit. Always decorative
 * (aria-hidden) — pair it with real copy, never as the only content. Colour
 * comes from `currentColor`, so set it with a token on the wrapper/class.
 */
export default function Starburst({
	size = 56,
	className,
	spikes = 12,
	variant = 'burst',
	outline = false,
}: StarburstProps) {
	const points =
		variant === 'sparkle'
			? sparklePoints()
			: variant === 'rays'
				? rayPoints(spikes)
				: variant === 'spiked'
					? spikedPoints(spikes)
					: variant === 'rough'
						? roughPoints()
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
			<polygon
				points={points.join(' ')}
				fill={outline ? 'none' : 'currentColor'}
				stroke={outline ? 'currentColor' : 'none'}
				strokeWidth={outline ? 1.4 : 0}
				strokeLinejoin="round"
			/>
		</svg>
	);
}
