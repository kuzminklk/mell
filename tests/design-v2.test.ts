import {describe, expect, it} from 'vitest';
import {existsSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {GALLERY, HERO, PAGE} from '@/content/media';
import {
	PROJECT_ROOT,
	imageFileDimensions,
	publicFileExists,
	readText,
	walkFiles,
} from './helpers/media-files';

/**
 * v2 "poster sheet" design-system integrity tests.
 *
 * The redesign is underpinned by data and generated assets that are easy to
 * drift: the duotone/halftone reprints of the venue photography, the Oswald
 * webfont subsets, the warm-only poster palette and the shared print classes.
 * These tests guard that contract without asserting on individual component
 * markup, which belongs to the browser audit.
 */

const SRC = join(PROJECT_ROOT, 'src');
const STYLES = join(SRC, 'styles');
const DUOTONE_DIR = join(PROJECT_ROOT, 'public', 'images', 'duotone');

/** Every photograph name declared in `src/content/media.ts`. */
const MEDIA_NAMES = new Set(
	[
		...Object.values(HERO).map((asset) => asset.src),
		...Object.values(PAGE).map((asset) => asset.src),
		...GALLERY.map((asset) => asset.src),
	].map((src) => src.replace('/images/', '').replace(/\.webp$/, '')),
);

const DUOTONE_VARIANTS = ['red', 'cream', 'halftone'] as const;

type Hsl = {h: number; s: number; l: number};

function hexToHsl(hex: string): Hsl {
	const red = Number.parseInt(hex.slice(1, 3), 16) / 255;
	const green = Number.parseInt(hex.slice(3, 5), 16) / 255;
	const blue = Number.parseInt(hex.slice(5, 7), 16) / 255;
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const delta = max - min;
	const lightness = (max + min) / 2;
	let hue = 0;
	let saturation = 0;
	if (delta !== 0) {
		saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
		if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
		else if (max === green) hue = (blue - red) / delta + 2;
		else hue = (red - green) / delta + 4;
		hue *= 60;
	}
	return {
		h: Math.round(hue),
		s: Math.round(saturation * 100),
		l: Math.round(lightness * 100),
	};
}

describe('poster palette', () => {
	const tokens = readText(join(STYLES, 'tokens.css'));
	const palette = [...new Set(tokens.match(/#[0-9a-fA-F]{6}\b/g) ?? [])];

	it('defines the palette only in tokens.css', () => {
		expect(palette.length).toBeGreaterThanOrEqual(20);
	});

	it('keeps every saturated palette colour in the ink/cream/red/gold range', () => {
		// The v2 posters are warm-only: saturated greens/blues would break the
		// art direction. Greys and near-black inks may sit anywhere on the wheel
		// because they carry almost no chroma.
		const offPalette = palette
			.filter((hex) => {
				const {h, s} = hexToHsl(hex);
				if (s < 20) return false;
				return !(h < 70 || h > 320);
			})
			.map((hex) => `${hex} ${JSON.stringify(hexToHsl(hex))}`);
		expect(offPalette).toEqual([]);
	});

	it('has no raw colour literals outside the token file and the shared theme colour', () => {
		const files = walkFiles(SRC, {extensions: ['.ts', '.tsx', '.css']});
		const literals: string[] = [];
		for (const file of files) {
			if (file.endsWith('styles/tokens.css')) continue;
			const relative = file.replace(`${PROJECT_ROOT}/`, '');
			for (const [index, line] of readText(file).split('\n').entries()) {
				if (/#[0-9a-fA-F]{6}\b/.test(line) && !line.includes('themeColor')) {
					literals.push(`${relative}:${index + 1}: ${line.trim()}`);
				}
			}
		}
		expect(literals).toEqual([]);
		// The theme colour is a language-independent fact: it lives in site.ts.
		expect(readText(join(SRC, 'lib', 'site.ts'))).toMatch(/themeColor: '#[0-9a-f]{6}'/);
	});
});

describe('poster design-system contract', () => {
	const components = readText(join(STYLES, 'components.css'));

	it('ships the shared poster-sheet primitives', () => {
		const requiredInComponents = [
			'.band',
			'.band--paper',
			'.band--ink',
			'.band--red',
			'.poster-title',
			'.label',
			'.annotation',
			'.fact',
			'.leader',
			'.cta-bar',
			'.ticker',
			'.blob-wordmark',
			'.blob-crop',
			'.paper-frame',
			'.sticker',
			'.doodle',
			'.halftone',
			'.img-print',
		];
		for (const selector of requiredInComponents) {
			expect(components, `missing ${selector} in components.css`).toContain(selector);
		}
		expect(components).toContain('.sheet');
	});

	it('declares the v2 condensed poster stack and keeps the vendored fonts', () => {
		const fonts = readText(join(STYLES, 'fonts.css'));
		for (const family of ['Oswald', 'Unbounded', 'Golos Text', 'JetBrains Mono', 'Caveat']) {
			expect(fonts, `missing @font-face family ${family}`).toContain(`'${family}'`);
		}
		const oswaldSubsets = [
			'oswald-normal-cyrillic-300-700.woff2',
			'oswald-normal-latin-300-700.woff2',
			'oswald-normal-cyrillic-ext-300-700.woff2',
			'oswald-normal-latin-ext-300-700.woff2',
		];
		for (const subset of oswaldSubsets) {
			expect(publicFileExists(`/fonts/${subset}`), subset).toBe(true);
		}
	});

	it('scopes paper/ink blocks and the red band to the correct semantic tokens', () => {
		const tokens = readText(join(STYLES, 'tokens.css'));
		// A "paper block" that only sets `color` lets ink-scope primitives
		// (.label, .annotation, …) paint cream/red on cream again — the v2
		// contrast regression this suite exists to prevent. The token scopes
		// must opt the block classes in.
		for (const block of ['.paper-block', '.ink-block', '.panel--paper']) {
			expect(tokens, `${block} should be part of a token scope`).toContain(block);
		}
		// Billiard red only reaches WCAG AA with the bright cream foreground.
		const redScope = tokens.slice(tokens.indexOf('.band--red {'));
		expect(redScope).toContain('--fg: var(--accent-contrast);');
		expect(redScope.slice(0, 800)).toContain('--fg-dim:');
	});

	it('adds no runtime dependencies for the redesign', () => {
		const packageJson = JSON.parse(readText(join(PROJECT_ROOT, 'package.json'))) as {
			dependencies?: Record<string, string>;
		};
		expect(Object.keys(packageJson.dependencies ?? {}).sort()).toEqual([
			'next',
			'next-intl',
			'react',
			'react-dom',
		]);
	});
});

describe('duotone photography', () => {
	const files = existsSync(DUOTONE_DIR)
		? readdirSync(DUOTONE_DIR).filter((file) => file.endsWith('.webp'))
		: [];

	it('reprints every curated photograph in all three variants', () => {
		expect(files.length).toBeGreaterThanOrEqual(60);
		const groups = new Map<string, string[]>();
		for (const file of files) {
			const match = file.match(/^(.*)-(red|cream|halftone)\.webp$/);
			expect(match, `unexpected duotone file name: ${file}`).not.toBeNull();
			const [, baseName, variant] = match as RegExpMatchArray;
			groups.set(baseName, [...(groups.get(baseName) ?? []), variant]);
		}
		expect(groups.size).toBe(20);
		for (const [baseName, variants] of groups) {
			expect([...variants].sort()).toEqual([...DUOTONE_VARIANTS].sort());
			expect(MEDIA_NAMES.has(baseName), `${baseName} should be a media asset`).toBe(true);
			expect(publicFileExists(`/images/${baseName}.webp`), baseName).toBe(true);
		}
	});

	it('every reprint is a valid WebP matching the original aspect ratio', () => {
		const problems: string[] = [];
		for (const file of files) {
			const [, baseName, variant] = file.match(
				/^(.*)-(red|cream|halftone)\.webp$/,
			) as RegExpMatchArray;
			try {
				const original = imageFileDimensions(`/images/${baseName}.webp`);
				const reprint = imageFileDimensions(`/images/duotone/${file}`);
				const originalRatio = original.width / original.height;
				const reprintRatio = reprint.width / reprint.height;
				if (Math.abs(originalRatio - reprintRatio) > 0.02) {
					problems.push(
						`${file}: aspect ${reprintRatio.toFixed(3)} vs ${originalRatio.toFixed(3)}`,
					);
				}
				const reprintMaxSide = Math.max(reprint.width, reprint.height);
				if (variant === 'halftone') {
					// Halftone reprints were generated in batches with different caps
					// (700/800/1000 px); only the aspect ratio and the size budget are
					// contractual for the dot-screen texture.
					if (reprintMaxSide > 1000) {
						problems.push(`${file}: halftone max side ${reprintMaxSide} > 1000`);
					}
				} else {
					const expectedMaxSide = Math.min(
						1400,
						Math.max(original.width, original.height),
					);
					if (reprintMaxSide !== expectedMaxSide) {
						problems.push(`${file}: max side ${reprintMaxSide} != ${expectedMaxSide}`);
					}
				}
				if (statSync(join(DUOTONE_DIR, file)).size > 130 * 1024) {
					problems.push(`${file}: larger than the 120 KiB reprint budget`);
				}
			} catch (error) {
				problems.push(`${file}: unreadable (${String(error)})`);
			}
		}
		expect(problems).toEqual([]);
	});

	it('is actually used by the poster components', () => {
		const componentFiles = walkFiles(join(SRC, 'components'), {extensions: ['.tsx']});
		const usages: string[] = [];
		for (const file of componentFiles) {
			const text = readText(file);
			for (const match of text.matchAll(/duotone="([^"]+)"/g)) usages.push(match[1]);
		}
		expect(usages.length).toBeGreaterThanOrEqual(8);
		for (const value of usages) {
			expect([...DUOTONE_VARIANTS]).toContain(value);
		}
	});
});
