'use client';

import {
	useEffect,
	useId,
	useState,
	type CSSProperties,
	type ElementType,
	type ReactNode,
} from 'react';

type RevealVariant = 'up' | 'fade' | 'rise' | 'clip';

type RevealProps = {
	children: ReactNode;
	/** Semantic wrapper element; defaults to a plain div. */
	as?: 'div' | 'section' | 'article' | 'figure' | 'li' | 'span';
	/** `up` slides, `fade` only fades, `rise` lifts from further below, `clip` wipes. */
	variant?: RevealVariant;
	/** Stagger in milliseconds, applied as the CSS transition delay. */
	delay?: number;
	threshold?: number;
	/** Re-hide after leaving the viewport (default: reveal once). */
	once?: boolean;
	className?: string;
};

/**
 * Scroll reveal for collage pieces. IntersectionObserver flips `data-revealed`;
 * the visual contract lives in components.css (`[data-reveal]`). The wrapper
 * starts transparent in server markup, so it is only for content that is
 * already readable without animation — never for the page's only copy of a
 * fact. `prefers-reduced-motion` and no-script environments force it visible.
 */
export default function Reveal({
	children,
	as = 'div',
	variant = 'up',
	delay = 0,
	threshold = 0.18,
	once = true,
	className,
}: RevealProps) {
	// The hook id doubles as the effect's DOM handle: no ref prop is passed
	// through a dynamic tag, which keeps React 19 ref semantics simple.
	const revealId = useId();
	const [revealed, setRevealed] = useState(false);

	useEffect(() => {
		const node = document.querySelector<HTMLElement>(`[data-reveal-id="${revealId}"]`);
		if (!node) return;

		if (typeof IntersectionObserver === 'undefined') {
			const frame = requestAnimationFrame(() => setRevealed(true));
			return () => cancelAnimationFrame(frame);
		}

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setRevealed(true);
						if (once) observer.disconnect();
					} else if (!once && entry.intersectionRatio === 0) {
						setRevealed(false);
					}
				}
			},
			{threshold, rootMargin: '0px 0px -8% 0px'},
		);

		observer.observe(node);
		return () => observer.disconnect();
	}, [once, revealId, threshold]);

	const Tag = as as ElementType;
	const attributes = {
		className,
		'data-reveal': variant,
		'data-reveal-id': revealId,
		'data-revealed': revealed ? 'true' : 'false',
		style: {'--reveal-delay': `${delay}ms`} as CSSProperties,
	};

	return <Tag {...attributes}>{children}</Tag>;
}
