import Image from 'next/image';
import type {ImageAsset} from '@/content/media';

type PhotoTone = 'none' | 'mono' | 'warm' | 'duotone';
type PhotoFrame = 'none' | 'ink' | 'red' | 'gold' | 'cream';
type PhotoTilt = 'none' | 'left' | 'right' | 'left-lg' | 'right-lg';

type PhotoProps = {
	image: ImageAsset;
	alt: string;
	/** Responsive `sizes` hint; defaults to a half-width editorial image. */
	sizes?: string;
	priority?: boolean;
	/** Applied to the `<img>`, so section modules can still control cropping. */
	className?: string;
	/** Warm-mono and red duotone treatments; venue photography should be muted. */
	tone?: PhotoTone;
	/**
	 * Wraps the image in a framed figure. `red`/`gold`/`cream` add the offset
	 * collage shadow; `ink` is the plain hairline frame.
	 */
	frame?: PhotoFrame;
	tilt?: PhotoTilt;
	/** Handwritten caption rendered inside the figure (localized copy). */
	caption?: string;
	/** Adds the film-grain overlay to a framed photo. */
	grain?: boolean;
};

const TONE_CLASS: Record<PhotoTone, string> = {
	none: '',
	mono: 'photo-mono',
	warm: 'photo-warm',
	duotone: 'photo-duotone',
};

const FRAME_CLASS: Record<PhotoFrame, string> = {
	none: '',
	ink: '',
	red: 'photo-frame--red',
	gold: 'photo-frame--gold',
	cream: 'photo-frame--cream',
};

const TILT_CLASS: Record<PhotoTilt, string> = {
	none: '',
	left: 'tilt-left',
	right: 'tilt-right',
	'left-lg': 'tilt-left-lg',
	'right-lg': 'tilt-right-lg',
};

/**
 * Locally committed venue photograph rendered through next/image.
 *
 * Plain usage stays a bare `<img>` (section modules keep full control). Pass
 * `frame` for the collage frame — hairline border, offset coloured shadow,
 * optional tilt, grain and handwritten caption — and `tone` for the
 * warm-mono/duotone treatment used across the site.
 */
export default function Photo({
	image,
	alt,
	sizes = '(max-width: 900px) 100vw, 50vw',
	priority = false,
	className,
	tone = 'none',
	frame = 'none',
	tilt = 'none',
	caption,
	grain = false,
}: PhotoProps) {
	const imageClasses = ['photo', TONE_CLASS[tone], className ?? ''].filter(Boolean).join(' ');

	const picture = (
		<Image
			src={image.src}
			alt={alt}
			width={image.width}
			height={image.height}
			sizes={sizes}
			priority={priority}
			className={imageClasses}
		/>
	);

	if (frame === 'none' && !caption) return picture;

	const frameClasses = [
		frame !== 'none' ? 'photo-frame' : 'photo-figure',
		FRAME_CLASS[frame],
		TILT_CLASS[tilt],
		grain ? 'grain' : '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<figure className={frameClasses}>
			<span className="photo-frame__media">{picture}</span>
			{caption ? <figcaption className="photo-frame__caption">{caption}</figcaption> : null}
		</figure>
	);
}
