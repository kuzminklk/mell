type MellWordmarkProps = {
	/** Brand lockup size. `hero` is the oversized home wordmark. */
	size?: 'brand' | 'display' | 'hero';
	/** Fill treatment: cream solid, outlined felt lettering or cream gradient. */
	variant?: 'solid' | 'outline' | 'gradient';
	/** Render the wordmark as another semantic element when needed. */
	as?: 'span' | 'div' | 'p';
	className?: string;
};

/**
 * The MELL wordmark — Unbounded 900, uppercase, tightened until the counters
 * nearly touch. The outlined and gradient variants carry the KIKS outline
 * lettering idea without borrowing its pink blobs. `MELL` is a brand name and
 * is allowed to live outside the message catalogues.
 */
export default function MellWordmark({
	size = 'brand',
	variant = 'solid',
	as: Tag = 'span',
	className,
}: MellWordmarkProps) {
	const classes = [
		'wordmark',
		`wordmark--${size}`,
		variant !== 'solid' ? `wordmark--${variant}` : '',
		className ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return <Tag className={classes}>MELL</Tag>;
}
