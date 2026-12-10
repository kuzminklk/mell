/**
 * Locally committed photography, sourced from the venue's own public Instagram
 * (`@cafe_mell_loungebar`) and rebuilt by `scripts/fetch-and-optimize-images.py`.
 *
 * Intrinsic dimensions must match the generated WebP files — the rebuild script
 * prints the manifest and `docs/design/image-credits.md` documents every photo.
 */

export type ImageAsset = {
	/** Public path of the locally optimized WebP file. */
	src: string;
	width: number;
	height: number;
};

const asset = (name: string, width: number, height: number): ImageAsset => ({
	src: `/images/${name}.webp`,
	width,
	height,
});

export const HERO = {
	/** Wide bar hall with billiard tables and yellow stools (2022 archive, watermark cropped). */
	room: asset('hero-room', 1200, 608),
	/** Guest playing on the red-felt pocket-billiard table next to the red table-football table. */
	billiard: asset('hero-billiard', 1200, 1600),
	/** DualSense controller in warm bar light. */
	controller: asset('hero-controller', 1200, 801),
	/** Waiter carrying a plate of appetizers through the hall. */
	barista: asset('hero-barista', 1200, 1600),
} as const;

export const PAGE = {
	playBilliard: asset('play-billiard', 1200, 1488),
	playPs5: asset('play-ps5', 1200, 1200),
	menuBurger: asset('menu-burger', 1000, 1160),
	menuPasta: asset('menu-pasta', 1200, 1492),
	menuDrink: asset('menu-drink', 1200, 1592),
	menuDessert: asset('menu-dessert', 1200, 1592),
	eventsTable: asset('events-table', 1200, 608),
	visitEntrance: asset('visit-entrance', 1200, 1208),
} as const;

/**
 * Gallery order is mirrored by `galleryPage.items` in the message catalogues:
 * index 0 = red-felt billiards, 2 = waiter, 3 = bar hall, 4 = sandwich,
 * 5 = burger, 6 = dessert, 7 = milkshake, 8 = DualSense, 10 = hookah,
 * 11 = table football.
 */
export const GALLERY: readonly ImageAsset[] = [
	asset('gallery-01', 1200, 1600),
	asset('gallery-02', 1200, 1505),
	asset('gallery-03', 1200, 1600),
	asset('gallery-04', 1200, 608),
	asset('gallery-05', 1200, 1492),
	asset('gallery-06', 1000, 1160),
	asset('gallery-07', 1200, 1592),
	asset('gallery-08', 1200, 1592),
	asset('gallery-09', 1200, 801),
	asset('gallery-10', 1200, 1600),
	asset('gallery-11', 1200, 1600),
	asset('gallery-12', 1200, 801),
] as const;
