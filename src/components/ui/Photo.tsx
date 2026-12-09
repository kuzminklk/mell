import Image from 'next/image';
import type {ImageAsset} from '@/content/media';

type PhotoProps = {
	image: ImageAsset;
	alt: string;
	/** Responsive `sizes` hint; defaults to a half-width editorial image. */
	sizes?: string;
	priority?: boolean;
	className?: string;
};

/** Locally committed venue photograph rendered through next/image. */
export default function Photo({
	image,
	alt,
	sizes = '(max-width: 900px) 100vw, 50vw',
	priority = false,
	className,
}: PhotoProps) {
	return (
		<Image
			src={image.src}
			alt={alt}
			width={image.width}
			height={image.height}
			sizes={sizes}
			priority={priority}
			className={className}
		/>
	);
}
