import Image from 'next/image';
import type {ImageAsset} from '@/content/media';

type StageBackdropProps = {
	image?: ImageAsset;
	priority?: boolean;
	className?: string;
};

/**
 * Fixed dark duotone venue photograph that the paper poster sheet floats over.
 * Purely decorative (`aria-hidden`): it sits behind `.sheet`, is dimmed by a
 * scrim and never carries information. Place once in the locale layout.
 */
export default function StageBackdrop({image, priority = false, className}: StageBackdropProps) {
	return (
		<div
			className={['stage-backdrop', className ?? ''].filter(Boolean).join(' ')}
			aria-hidden="true"
		>
			{image ? (
				<Image
					src={image.src}
					alt=""
					fill
					priority={priority}
					sizes="100vw"
					className="stage-backdrop__media"
				/>
			) : null}
			<span className="stage-backdrop__scrim" />
		</div>
	);
}
