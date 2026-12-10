import type {ReactNode} from 'react';

type MarqueeProps = {
	items: ReactNode[];
	/** Scroll pace; the duration tokens live in tokens.css. */
	speed?: 'slow' | 'normal' | 'fast';
	variant?: 'default' | 'paper' | 'red' | 'big';
	reverse?: boolean;
	/** Decorative by default; set false when the strip carries unique copy. */
	ariaHidden?: boolean;
	className?: string;
};

/**
 * Running ticker strip. Items are rendered twice so the -50% CSS animation
 * loops seamlessly; the duplicate is hidden from assistive technology. Keep
 * items short (one to three words) and localized. Pauses on hover/focus and
 * stops under `prefers-reduced-motion`.
 */
export default function Marquee({
	items,
	speed = 'normal',
	variant = 'default',
	reverse = false,
	ariaHidden = true,
	className,
}: MarqueeProps) {
	const classes = ['marquee', variant !== 'default' ? `marquee--${variant}` : '', className ?? '']
		.filter(Boolean)
		.join(' ');

	return (
		<div
			className={classes}
			data-speed={speed}
			data-reverse={reverse ? 'true' : undefined}
			aria-hidden={ariaHidden ? 'true' : undefined}
		>
			<div className="marquee__track">
				{[0, 1].map((copy) =>
					items.map((item, index) => (
						<span
							className="marquee__item"
							key={`${copy}-${index}`}
							aria-hidden={copy === 1 ? 'true' : undefined}
						>
							{item}
						</span>
					)),
				)}
			</div>
		</div>
	);
}
