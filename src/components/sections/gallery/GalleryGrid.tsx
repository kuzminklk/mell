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
};

const pad = (value: number) => String(value).padStart(2, '0');

/** Responsive masonry gallery with a keyboard-operable lightbox dialog. */
export default function GalleryGrid({photos, labels}: GalleryGridProps) {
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
	// Keyed on the open/closed boolean so browsing photos never re-runs the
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
		<section className={`section ${styles.section}`} aria-labelledby="gallery-grid-title">
			<h2 id="gallery-grid-title" className="sr-only">
				{labels.gallery}
			</h2>
			<div className={`container ${styles.inner}`}>
				<ul className={styles.grid}>
					{photos.map((photo, index) => (
						<li className={styles.cell} key={photo.src}>
							<button
								type="button"
								className={styles.trigger}
								aria-haspopup="dialog"
								aria-label={`${labels.open}: ${photo.caption}`}
								onClick={(event) => openAt(index, event.currentTarget)}
							>
								<span className={styles.frame}>
									<Image
										src={photo.src}
										alt={photo.alt}
										width={photo.width}
										height={photo.height}
										sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
										className={styles.photo}
									/>
								</span>
								<span className={styles.meta}>
									<span className={`mono ${styles.index}`} aria-hidden="true">
										{pad(index + 1)}
									</span>
									<span className={`hand ${styles.caption}`}>
										{photo.caption}
									</span>
								</span>
							</button>
						</li>
					))}
				</ul>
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
					<div className={styles.dialog}>
						<figure className={styles.figure}>
							<Image
								src={current.src}
								alt={current.alt}
								width={current.width}
								height={current.height}
								sizes="(max-width: 1100px) 92vw, 1000px"
								className={styles.dialogImage}
								priority
							/>
							<figcaption
								id="gallery-lightbox-caption"
								className={styles.dialogCaption}
							>
								<span className={`mono ${styles.counter}`}>
									{pad(active + 1)} / {pad(photos.length)}
								</span>
								<span className={`hand ${styles.dialogCaptionText}`}>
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
								<svg
									width="18"
									height="18"
									viewBox="0 0 20 20"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="square"
									aria-hidden="true"
									focusable="false"
								>
									<path d="M12.5 4 6.5 10l6 6" />
								</svg>
							</button>
							<button
								ref={closeRef}
								type="button"
								className={`${styles.control} ${styles.controlClose}`}
								aria-label={labels.close}
								onClick={close}
							>
								<svg
									width="18"
									height="18"
									viewBox="0 0 20 20"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="square"
									aria-hidden="true"
									focusable="false"
								>
									<path d="m5 5 10 10M15 5 5 15" />
								</svg>
							</button>
							<button
								type="button"
								className={styles.control}
								aria-label={labels.next}
								onClick={showNext}
							>
								<svg
									width="18"
									height="18"
									viewBox="0 0 20 20"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="square"
									aria-hidden="true"
									focusable="false"
								>
									<path d="m7.5 4 6 6-6 6" />
								</svg>
							</button>
						</div>
					</div>
				</div>
			) : null}
		</section>
	);
}
