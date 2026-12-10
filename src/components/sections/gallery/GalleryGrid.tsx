'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import styles from './GalleryGrid.module.css';

export type GalleryPhoto = {
	/** Public path of the locally optimized WebP file. */
	src: string;
	width: number;
	height: number;
	/** Localized description of the photograph. */
	alt: string;
	/** Localized caption shown under the photograph and in the lightbox. */
	caption: string;
};

export type GalleryLabels = {
	gallery: string;
	open: string;
	close: string;
	prev: string;
	next: string;
};

type GalleryGridProps = {
	photos: GalleryPhoto[];
	labels: GalleryLabels;
	/** Printed counter label, e.g. "12 кадров из зала". */
	counter: string;
	/** Handwritten annotation printed beside the contact sheet. */
	note?: string;
};

/** Duotone reprints derived by scripts/generate-duotone.py for selected room photos. */
const DUOTONE: Record<string, 'red' | 'cream' | 'halftone'> = {
	'gallery-01': 'red',
	'gallery-03': 'cream',
	'gallery-04': 'halftone',
	'gallery-09': 'red',
	'gallery-11': 'cream',
	'gallery-12': 'halftone',
};

const basename = (src: string) => src.split('/').pop()?.replace('.webp', '') ?? '';

const reprintSrc = (photo: GalleryPhoto) => {
	const variant = DUOTONE[basename(photo.src)];
	if (!variant) return photo.src;
	return photo.src.replace('/images/', '/images/duotone/').replace('.webp', `-${variant}.webp`);
};

const pad = (value: number) => String(value).padStart(2, '0');

/** Contact-sheet gallery with a keyboard-operable poster lightbox. */
export default function GalleryGrid({photos, labels, counter, note}: GalleryGridProps) {
	const [active, setActive] = useState<number | null>(null);
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const dialogRef = useRef<HTMLDivElement | null>(null);
	const closeRef = useRef<HTMLButtonElement | null>(null);

	const isOpen = active !== null;
	const current = active === null ? null : photos[active];

	const openAt = (index: number, trigger: HTMLButtonElement) => {
		triggerRef.current = trigger;
		setActive(index);
	};

	const close = useCallback(() => setActive(null), []);

	const showPrevious = useCallback(() => {
		setActive((index) =>
			index === null ? index : (index - 1 + photos.length) % photos.length,
		);
	}, [photos.length]);

	const showNext = useCallback(() => {
		setActive((index) => (index === null ? index : (index + 1) % photos.length));
	}, [photos.length]);

	// Scroll lock, focus entry, keyboard navigation and a simple focus trap.
	// Keyed on the open/closed boolean so browsing photos never re-runs these
	// side effects or steals focus back from the prev/next controls.
	useEffect(() => {
		if (!isOpen) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		closeRef.current?.focus();

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				close();
				return;
			}
			if (event.key === 'ArrowLeft') {
				event.preventDefault();
				showPrevious();
				return;
			}
			if (event.key === 'ArrowRight') {
				event.preventDefault();
				showNext();
				return;
			}
			if (event.key !== 'Tab' || !dialogRef.current) return;

			const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button');
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener('keydown', onKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [isOpen, close, showNext, showPrevious]);

	// Focus returns to the photograph that opened the dialog.
	useEffect(() => {
		if (!isOpen) triggerRef.current?.focus();
	}, [isOpen]);

	return (
		<section
			className={`band band--ink ${styles.section}`}
			aria-labelledby="gallery-grid-title"
		>
			<div className={`band__inner ${styles.inner}`}>
				<div className={styles.sheetHead}>
					<h2
						id="gallery-grid-title"
						className={`poster-title poster-title--sm ${styles.title}`}
					>
						{labels.gallery}
					</h2>
					<div className={styles.sheetMeta}>
						<span className="label">{counter}</span>
						{note ? <span className="annotation">{note}</span> : null}
					</div>
				</div>

				<ol className={styles.grid}>
					{photos.map((photo, index) => {
						const tilt = index % 3 === 0 ? 'left' : index % 3 === 1 ? 'right' : 'none';
						const taped = index % 4 === 0;

						return (
							<li className={styles.cell} key={photo.src}>
								<button
									type="button"
									className={styles.trigger}
									aria-haspopup="dialog"
									aria-label={`${labels.open}: ${photo.caption}`}
									onClick={(event) => openAt(index, event.currentTarget)}
								>
									<span
										className={`paper-frame${
											taped ? ' paper-frame--taped' : ''
										} ${styles.frame}`}
										data-tilt={tilt}
									>
										<Image
											src={reprintSrc(photo)}
											alt={photo.alt}
											width={photo.width}
											height={photo.height}
											sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
											className="img-print"
										/>
									</span>
									<span className={styles.meta}>
										<span className="label">{pad(index + 1)}</span>
										<span className={`annotation ${styles.caption}`}>
											{photo.caption}
										</span>
									</span>
								</button>
							</li>
						);
					})}
				</ol>
			</div>

			{current && active !== null ? (
				<div
					ref={dialogRef}
					className={styles.overlay}
					role="dialog"
					aria-modal="true"
					aria-labelledby="gallery-lightbox-caption"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) close();
					}}
				>
					<div className={`${styles.dialog} surface-paper`}>
						<button
							ref={closeRef}
							type="button"
							className={styles.close}
							aria-label={labels.close}
							onClick={close}
						>
							×
						</button>

						<figure className={styles.figure}>
							<Image
								src={current.src}
								alt={current.alt}
								width={current.width}
								height={current.height}
								sizes="(max-width: 1100px) 92vw, 1000px"
								className={`img-print ${styles.dialogImage}`}
								priority
							/>
							<figcaption
								id="gallery-lightbox-caption"
								className={styles.captionBlock}
							>
								<span className="label">{pad(active + 1)}</span>
								<span className={`annotation ${styles.dialogCaption}`}>
									{current.caption}
								</span>
							</figcaption>
						</figure>

						<div className={styles.controls}>
							<button
								type="button"
								className={styles.control}
								aria-label={labels.prev}
								onClick={showPrevious}
							>
								<span aria-hidden="true">←</span>
							</button>
							<span className={`label ${styles.counterChip}`}>
								{pad(active + 1)} / {pad(photos.length)}
							</span>
							<button
								type="button"
								className={styles.control}
								aria-label={labels.next}
								onClick={showNext}
							>
								<span aria-hidden="true">→</span>
							</button>
						</div>
					</div>
				</div>
			) : null}
		</section>
	);
}
