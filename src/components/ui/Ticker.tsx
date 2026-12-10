import type {ReactNode} from 'react';
import {PrintStar} from '@/components/brand/Doodles';

type TickerProps = {
	items: ReactNode[];
	/** Scroll pace, driven by the marquee duration tokens. */
	speed?: 'slow' | 'normal' | 'fast';
	tone?: 'ink' | 'paper' | 'red';
	size?: 'md' | 'lg';
	reverse?: boolean;
	/** Decorative repetition by default; set false if it carries unique copy. */
	ariaHidden?: boolean;
	className?: string;
};

const TONE_CLASS = {
	ink: '',
	paper: 'ticker--paper',
	red: 'ticker--red',
} as const;

/**
 * Poster ticker: condensed uppercase words separated by print stars
 * ("★ БИЛЬЯРД ★ PS5 ★ КАЛЬЯН ★"). Items render twice for a seamless loop; the
 * copy is hidden from assistive technology by default because it repeats short
 * service words that also exist in the page. Pauses on hover/focus, stops under
 * reduced motion.
 */
export default function Ticker({
	items,
	speed = 'normal',
	tone = 'ink',
	size = 'md',
	reverse = false,
	ariaHidden = true,
	className,
}: TickerProps) {
	const classes = ['ticker', TONE_CLASS[tone], size === 'lg' ? 'ticker--lg' : '', className ?? '']
		.filter(Boolean)
		.join(' ');

	return (
		<div
			className={classes}
			data-speed={speed}
			data-reverse={reverse ? 'true' : undefined}
			aria-hidden={ariaHidden ? 'true' : undefined}
		>
			<div className="ticker__track">
				{[0, 1].map((copy) =>
					items.map((item, index) => (
						<span
							className="ticker__item"
							key={`${copy}-${index}`}
							aria-hidden={copy === 1 ? 'true' : undefined}
						>
							{item}
							<PrintStar className="ticker__star" />
						</span>
					)),
				)}
			</div>
		</div>
	);
}
