import type {ReactNode} from 'react';

type CtaBarProps = {
	children: ReactNode;
	/** When present the bar is a link (tel:, https:) — otherwise static copy. */
	href?: string;
	tone?: 'ink' | 'paper' | 'red';
	size?: 'bar' | 'sm' | 'inline';
	/** `in` = → LABEL ← (reference); `out` = ← LABEL →; `none` = no arrows. */
	arrows?: 'in' | 'out' | 'none';
	className?: string;
};

const TONE_CLASS = {
	ink: '',
	paper: 'cta-bar--paper',
	red: 'cta-bar--red',
} as const;

const SIZE_CLASS = {
	bar: '',
	sm: 'cta-bar--sm',
	inline: 'cta-bar--inline',
} as const;

/**
 * Black print CTA bar from the reference: condensed uppercase label framed by
 * inward arrows ("→ ЗАБРОНИРОВАТЬ ←"). Full width inside a band by default;
 * `size="inline"` is a sticker-sized variant. Pass localized copy as children
 * and a `tel:`/Instagram/route href when it is an action.
 */
export default function CtaBar({
	children,
	href,
	tone = 'ink',
	size = 'bar',
	arrows = 'in',
	className,
}: CtaBarProps) {
	const classes = ['cta-bar', TONE_CLASS[tone], SIZE_CLASS[size], className ?? '']
		.filter(Boolean)
		.join(' ');
	const external = Boolean(href && /^https?:/i.test(href));
	const content = (
		<>
			{arrows !== 'none' ? (
				<span className="cta-bar__arrow" aria-hidden="true">
					{arrows === 'in' ? '→' : '←'}
				</span>
			) : null}
			<span className="cta-bar__label">{children}</span>
			{arrows !== 'none' ? (
				<span className="cta-bar__arrow" aria-hidden="true">
					{arrows === 'in' ? '←' : '→'}
				</span>
			) : null}
		</>
	);

	if (!href) {
		return <span className={classes}>{content}</span>;
	}

	return (
		<a
			className={classes}
			href={href}
			target={external ? '_blank' : undefined}
			rel={external ? 'noreferrer' : undefined}
		>
			{content}
		</a>
	);
}
