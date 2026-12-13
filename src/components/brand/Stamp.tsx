import type {ReactNode} from 'react';

type StampProps = {
	children: ReactNode;
	/** Ink is the default; oxblood is the ONE sparse accent (max one per page). */
	tone?: 'ink' | 'red';
	/** Filled stamp block instead of an outlined rubber stamp. */
	solid?: boolean;
	/** Circular stamp (dates, seals, "18+"). */
	round?: boolean;
	size?: 'sm' | 'md' | 'lg';
	/** Override the default -4deg rotation; `false` keeps it straight. */
	rotate?: boolean;
	className?: string;
};

/**
 * Rubber-stamp label from the v3 print kit: typewriter caps inside an outlined
 * (or solid) box, slightly rotated. Budget: at most one per band, at most one
 * oxblood stamp per page. Decorative shape, readable text — no aria-hidden.
 */
export default function Stamp({
	children,
	tone = 'ink',
	solid = false,
	round = false,
	size = 'md',
	rotate = true,
	className,
}: StampProps) {
	const classes = [
		'stamp',
		tone === 'red' ? 'stamp--red' : '',
		solid ? 'stamp--solid' : '',
		round ? 'stamp--round' : '',
		size === 'lg' ? 'stamp--lg' : '',
		rotate ? '' : 'stamp--flat',
		className ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return <span className={classes}>{children}</span>;
}
