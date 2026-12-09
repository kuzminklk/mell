/** Locally committed photography, sourced from the venue's Instagram (see image credits). */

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
	room: asset('hero-room', 1080, 1440),
	billiard: asset('hero-billiard', 1440, 1920),
	controller: asset('hero-controller', 1440, 961),
	barista: asset('hero-barista', 1440, 1920),
} as const;

export const PAGE = {
	playBilliard: asset('play-billiard', 1440, 1920),
	playPs5: asset('play-ps5', 1086, 1448),
	menuBurger: asset('menu-burger', 1440, 1910),
	menuPasta: asset('menu-pasta', 1440, 1912),
	menuDrink: asset('menu-drink', 1440, 1910),
	menuDessert: asset('menu-dessert', 1440, 1910),
	eventsTable: asset('events-table', 480, 853),
	visitEntrance: asset('visit-entrance', 480, 853),
} as const;

/** Gallery order is mirrored by `galleryPage.items` in the message catalogs. */
export const GALLERY: readonly ImageAsset[] = [
	asset('gallery-01', 1440, 1920),
	asset('gallery-02', 1080, 1440),
	asset('gallery-03', 1440, 1920),
	asset('gallery-04', 1440, 1920),
	asset('gallery-05', 1440, 1912),
	asset('gallery-06', 1440, 1910),
	asset('gallery-07', 1440, 1910),
	asset('gallery-08', 1440, 1910),
	asset('gallery-09', 1440, 961),
	asset('gallery-10', 1086, 1448),
	asset('gallery-11', 480, 853),
	asset('gallery-12', 1440, 1806),
] as const;
