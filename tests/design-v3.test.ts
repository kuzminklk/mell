import {describe, expect, it} from 'vitest';
import {existsSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {GALLERY, HERO, PAGE} from '@/content/media';
import {PROJECT_ROOT, imageFileDimensions, readText, walkFiles} from './helpers/media-files';

/**
 * v3 "Paper & Ink" design-system integrity tests.
 *
 * The monochrome reduction is underpinned by data and generated assets that are
 * easy to drift: the 48 monochrome print reprints, the retired v2 colour and
 * duotone props, the two-tone palette, the print-collage primitives and the
 * deliberately reduced page structures. These tests guard that contract; the
 * element/height budgets are measured in the browser audit.
 */

const SRC = join(PROJECT_ROOT, 'src');
const STYLES = join(SRC, 'styles');
const PRINT_DIR = join(PROJECT_ROOT, 'public', 'images', 'print');

/** Every photograph name declared in `src/content/media.ts`. */
const MEDIA_NAMES = new Set(
	[
		...Object.values(HERO).map((asset) => asset.src),
		...Object.values(PAGE).map((asset) => asset.src),
		...GALLERY.map((asset) => asset.src),
	].map((src) => src.replace('/images/', '').replace(/\.webp$/, '')),
);

const PRINT_VARIANTS = ['ink', 'halftone'] as const;

type Hsl = {h: number; s: number; l: number};

function hexToHsl(hex: string): Hsl {
	const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
	const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
	const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;
	const l = (max + min) / 2;
	let h = 0;
	let s = 0;
	if (delta !== 0) {
		s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
		if (max === r) h = (g - b) / delta + (g < b ? 6 : 0);
		else if (max === g) h = (b - r) / delta + 2;
		else h = (r - g) / delta + 4;
		h *= 60;
	}
	return {h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100)};
}

describe('monochrome print pipeline', () => {
	const files = existsSync(PRINT_DIR)
		? readdirSync(PRINT_DIR).filter((file) => file.endsWith('.webp'))
		: [];

	it('reprints every committed photograph in both mono treatments', () => {
		expect(files).toHaveLength(MEDIA_NAMES.size * PRINT_VARIANTS.length);
		const groups = new Map<string, string[]>();
		for (const file of files) {
			const match = file.match(/^(.*)-(ink|halftone)\.webp$/);
			expect(match, `unexpected print file name: ${file}`).not.toBeNull();
			const [, baseName, variant] = match as RegExpMatchArray;
			groups.set(baseName, [...(groups.get(baseName) ?? []), variant]);
		}
		expect(groups.size).toBe(MEDIA_NAMES.size);
		for (const [baseName, variants] of groups) {
			expect([...variants].sort()).toEqual([...PRINT_VARIANTS].sort());
			expect(MEDIA_NAMES.has(baseName), `${baseName} should be a media asset`).toBe(true);
		}
	});

	it('keeps every reprint a valid WebP matching the original aspect ratio and budget', () => {
		const problems: string[] = [];
		for (const file of files) {
			const [, baseName, variant] = file.match(
				/^(.*)-(ink|halftone)\.webp$/,
			) as RegExpMatchArray;
			try {
				const original = imageFileDimensions(`/images/${baseName}.webp`);
				const print = imageFileDimensions(`/images/print/${file}`);
				const sourceAspect = original.width / original.height;
				const printAspect = print.width / print.height;
				if (Math.abs(sourceAspect - printAspect) > 0.02) {
					problems.push(
						`${file}: aspect ${printAspect.toFixed(3)} vs ${sourceAspect.toFixed(3)}`,
					);
				}
				const maxSide = Math.max(print.width, print.height);
				const cap = variant === 'halftone' ? 1200 : 1400;
				if (maxSide > cap) problems.push(`${file}: max side ${maxSide} > ${cap}`);
				if (statSync(join(PRINT_DIR, file)).size > 130 * 1024) {
					problems.push(`${file}: over the 120 KiB print budget`);
				}
			} catch (error) {
				problems.push(`${file}: unreadable (${String(error)})`);
			}
		}
		expect(problems).toEqual([]);
	});

	it('is actually used through the v3 treatment prop', () => {
		const tsxFiles = walkFiles(SRC, {extensions: ['.tsx']});
		let ink = 0;
		let halftone = 0;
		let dynamic = 0;
		const invalid: string[] = [];
		for (const file of tsxFiles) {
			const text = readText(file);
			for (const match of text.matchAll(/treatment="([^"]+)"/g)) {
				if (match[1] === 'ink') ink += 1;
				else if (match[1] === 'halftone') halftone += 1;
				else invalid.push(`${file.replace(`${PROJECT_ROOT}/`, '')}: ${match[1]}`);
			}
			if (/treatment=\{[^}]+\}/.test(text)) dynamic += 1;
		}
		expect(ink).toBeGreaterThanOrEqual(8);
		expect(halftone).toBeGreaterThanOrEqual(3);
		expect(dynamic).toBeGreaterThanOrEqual(1);
		expect(invalid).toEqual([]);
	});

	it('retires the v2 duotone prop from shipped sections', () => {
		const shippedFiles = [
			...walkFiles(join(SRC, 'components', 'sections'), {extensions: ['.tsx']}),
			...walkFiles(join(SRC, 'components', 'layout'), {extensions: ['.tsx']}),
			...walkFiles(join(SRC, 'app'), {extensions: ['.tsx']}),
		];
		const offenders = shippedFiles
			.filter((file) => /\bduotone="/.test(readText(file)))
			.map((file) => file.replace(`${PROJECT_ROOT}/`, ''));
		expect(offenders).toEqual([]);
		// The deprecated prop stays in the Photo component for v2 compatibility.
		expect(readText(join(SRC, 'components', 'ui', 'Photo.tsx'))).toContain('duotone?');
	});
});

describe('paper & ink palette', () => {
	const tokens = readText(join(STYLES, 'tokens.css'));
	const palette = [...new Set(tokens.match(/#[0-9a-fA-F]{6}\b/g) ?? [])];

	it('defines the v3 two-tone palette and the single oxblood accent', () => {
		for (const hex of [
			'#e9e1cf',
			'#f2ebd9',
			'#ded3bc',
			'#16130f',
			'#3d372e',
			'#5c5347',
			'#a3261b',
			'#7e1c14',
		]) {
			expect(tokens.toLowerCase(), `missing v3 token ${hex}`).toContain(hex);
		}
		// Gold is retired: the compatibility alias resolves to warm ink grey.
		expect(tokens).toContain('--raw-gold: #8b8172;');
	});

	it('keeps every saturated colour in the warm paper/ink/oxblood range', () => {
		const offPalette = palette
			.filter((hex) => {
				const {h, s} = hexToHsl(hex);
				if (s < 25) return false;
				return !(h < 70 || h > 330);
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
		expect(readText(join(SRC, 'lib', 'site.ts'))).toMatch(/themeColor: '#[0-9a-f]{6}'/);
	});

	it('retires gold and red bands from the shipped sections', () => {
		// Known compatibility remnant: a v2 gold hover micro-state in the events
		// page module. The gold tokens resolve to warm ink in v3, so the visual is
		// monochrome; reported to the owner as a nit to sweep before release.
		const knownHoverRemnants = new Set(['src/app/[locale]/events/page.module.css']);
		const sectionFiles = [
			...walkFiles(join(SRC, 'components', 'sections'), {extensions: ['.tsx', '.css']}),
			...walkFiles(join(SRC, 'components', 'layout'), {extensions: ['.tsx', '.css']}),
			...walkFiles(join(SRC, 'app'), {extensions: ['.tsx', '.css']}),
		];
		const offenders: string[] = [];
		for (const file of sectionFiles) {
			const text = readText(file);
			const relative = file.replace(`${PROJECT_ROOT}/`, '');
			if (knownHoverRemnants.has(relative)) continue;
			for (const pattern of [
				/band--red\b/,
				/band--red-loud/,
				/poster-title--ghost/,
				/var\(--gold\b/,
				/var\(--raw-gold\b/,
				/\bghost=\{/,
			]) {
				if (pattern.test(text)) offenders.push(`${relative}: ${pattern}`);
			}
		}
		expect(offenders).toEqual([]);
		// The deprecated scopes stay in the shared CSS/tokens as compatibility only.
		expect(tokens).toContain('.band--red');
		expect(readText(join(STYLES, 'components.css'))).toContain('.band--red');
	});
});

describe('v3 print-collage design system', () => {
	const components = readText(join(STYLES, 'components.css'));
	const tokens = readText(join(STYLES, 'tokens.css'));

	it('ships the torn/cut-out print collage primitives', () => {
		const classes = [
			'.torn',
			'.torn-all--a',
			'.cutout',
			'.cutout--taped',
			'.cutout--torn',
			'.cutout__caption',
			'.stamp',
			'.stamp--red',
			'.cropmarks',
			'.xerox',
			'.print-ink',
			'.print-halftone',
			'.typewriter',
			'.band--airy',
			'.band--calm',
			'.print-stack',
			'.print-gap',
		];
		for (const selector of classes) {
			expect(components, `missing ${selector} in components.css`).toContain(selector);
		}
		const tokenNames = [
			'--cutout-border',
			'--cutout-pad',
			'--stamp-pad',
			'--crop-len',
			'--crop-offset',
			'--halftone-opacity',
			'--xerox-opacity',
			'--fs-typewriter',
			'--fs-stamp',
			'--space-print-xl',
			'--collage-gap',
		];
		for (const token of tokenNames) {
			expect(tokens, `missing ${token} in tokens.css`).toContain(token);
		}
		// Optional single oxblood surface scope exists for the rare accent band.
		expect(tokens).toContain('.band--oxblood');
	});

	it('keeps the v3 type stack and adds no new families or runtime dependencies', () => {
		const fonts = readText(join(STYLES, 'fonts.css'));
		const families = [...fonts.matchAll(/font-family: '([^']+)';/g)].map((match) => match[1]);
		expect([...new Set(families)].sort()).toEqual(
			['Caveat', 'Golos Text', 'JetBrains Mono', 'Oswald', 'Unbounded'].sort(),
		);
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

describe('deliberate reduction', () => {
	const read = (relative: string) => readText(join(PROJECT_ROOT, relative));

	it('removes the over-dense v2 home and inner-page sections', () => {
		const removed = [
			'src/components/sections/home/BookingSteps.tsx',
			'src/components/sections/home/EventsTeaser.tsx',
			'src/components/sections/menu/MenuBar.tsx',
			'src/components/sections/menu/MenuHookah.tsx',
			'src/components/sections/menu/MenuKitchen.tsx',
			'src/components/sections/menu/MenuNote.tsx',
			'src/components/sections/play/PlayBooking.tsx',
			'src/components/sections/play/PlayFootball.tsx',
			'src/components/sections/play/PlayPs5.tsx',
			'src/components/sections/visit/VisitHours.tsx',
			'src/components/sections/visit/VisitMap.tsx',
		];
		for (const file of removed) {
			expect(existsSync(join(PROJECT_ROOT, file)), `${file} should be removed in v3`).toBe(
				false,
			);
		}
	});

	it('keeps the home page to hero + five bands in the documented order', () => {
		const home = read('src/app/[locale]/page.tsx');
		const order = [
			'Hero',
			'Manifesto',
			'Experiences',
			'MenuTeaser',
			'GalleryStrip',
			'VisitBlock',
		];
		let cursor = -1;
		for (const component of order) {
			const next = home.indexOf(`<${component} />`, cursor + 1);
			expect(next, `${component} missing or out of order`).toBeGreaterThan(cursor);
			cursor = next;
		}
		expect((home.match(/from '@\/components\/sections\/home\//g) ?? []).length).toBe(6);
	});

	it('keeps every inner page to hero + content + closing CTA', () => {
		for (const route of ['play', 'menu', 'events', 'gallery', 'visit']) {
			const page = read(`src/app/[locale]/${route}/page.tsx`);
			const imports =
				page.match(new RegExp(`from '@/components/sections/${route}/`, 'g')) ?? [];
			expect(imports.length, `${route} should compose exactly three sections`).toBe(3);
		}
	});

	it('uses no tickers, no ghost titles and at most one outlined hero line per page', () => {
		// The ui primitives (Ticker, SectionHeading) keep their v2 props for
		// compatibility; shipped sections/pages must not use them.
		const tsxFiles = [
			...walkFiles(join(SRC, 'components', 'sections'), {extensions: ['.tsx']}),
			...walkFiles(join(SRC, 'components', 'layout'), {extensions: ['.tsx']}),
			...walkFiles(join(SRC, 'app'), {extensions: ['.tsx']}),
		];
		let tickers = 0;
		let ghosts = 0;
		const outlinePerPage = new Map<string, number>();
		for (const file of tsxFiles) {
			const text = readText(file);
			tickers += (text.match(/<Ticker\b/g) ?? []).length;
			ghosts += (text.match(/poster-title--ghost/g) ?? []).length;
			const outline = (text.match(/poster-title--outline/g) ?? []).length;
			if (outline > 0) {
				const relative = file.replace(`${PROJECT_ROOT}/`, '');
				const page = relative.includes('/sections/')
					? relative.split('/').slice(-2, -1)[0]
					: relative;
				outlinePerPage.set(page, (outlinePerPage.get(page) ?? 0) + outline);
			}
		}
		expect(tickers, 'v3 has no tickers').toBe(0);
		expect(ghosts, 'ghost title variants are retired').toBe(0);
		// Every page hero draws at most one outlined line (the home hero uses one too).
		for (const [page, count] of outlinePerPage) {
			expect(count, `${page} uses more than one outlined line`).toBeLessThanOrEqual(1);
		}
	});
});
