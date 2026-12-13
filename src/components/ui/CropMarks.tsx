import type {ReactNode} from 'react';

type CropMarksProps = {
	children: ReactNode;
	/** Marks are ink on paper; use `paper` inside an ink band. */
	tone?: 'ink' | 'paper';
	/** Tighter 6px offset for small prints. */
	tight?: boolean;
	className?: string;
};

/**
 * Print crop/registration marks around a collage block: four hairline corner
 * marks sitting outside the element edges. Purely decorative, so the wrapper
 * adds no accessible content. Budget: one mark frame per band at most.
 */
export default function CropMarks({
	children,
	tone = 'ink',
	tight = false,
	className,
}: CropMarksProps) {
	const classes = [
		'cropmarks',
		tone === 'paper' ? 'cropmarks--on-ink' : '',
		tight ? 'cropmarks--tight' : '',
		className ?? '',
	]
		.filter(Boolean)
		.join(' ');

	return <div className={classes}>{children}</div>;
}
