import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {hours} from '@/content/venue';
import {localeNames, locales, routing, type Locale} from '@/i18n/routing';
import {catalogues, isNonEmptyString, stringAt} from './helpers/messages';
import {PROJECT_ROOT} from './helpers/media-files';

/**
 * Trilingual integrity tests.
 *
 * `pnpm check:i18n` already enforces catalogue parity; these tests add the
 * contract that the browser QA cannot easily observe: the three catalogues are
 * genuinely translated (not copies of Russian), the language-independent venue
 * facts are identical in every locale, and the arrays the UI indexes into line
 * up. A copy-pasted Russian catalogue would pass a shape check but fail here.
 */

const CYRILLIC = /[\u0400-\u04FF]/;
const BELARUSIAN_MARKERS = /[\u045E\u040E\u0456\u0406]/; // ў Ў і І

type Shape = string | number | {[key: string]: Shape} | Shape[];

/** Structure of a message catalogue: keys, nested objects and array lengths. */
function shapeOf(value: unknown): Shape {
	if (Array.isArray(value)) return value.map((item) => shapeOf(item));
	if (value !== null && typeof value === 'object') {
		return Object.fromEntries(
			Object.entries(value as Record<string, unknown>).map(([key, child]) => [
				key,
				shapeOf(child),
			]),
		);
	}
	return typeof value;
}

/** ICU placeholder names grouped by dotted message path. */
function placeholdersOf(value: unknown, path = ''): Map<string, string[]> {
	const result = new Map<string, string[]>();
	const walk = (node: unknown, currentPath: string) => {
		if (Array.isArray(node)) {
			node.forEach((child, index) => walk(child, `${currentPath}.${index}`));
			return;
		}
		if (node !== null && typeof node === 'object') {
			for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
				walk(child, currentPath ? `${currentPath}.${key}` : key);
			}
			return;
		}
		if (typeof node === 'string') {
			const names = [...node.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(
				(match) => match[1],
			);
			if (names.length > 0) result.set(currentPath, names.sort());
		}
	};
	walk(value, path);
	return result;
}

function rawCatalogue(locale: Locale): string {
	return readFileSync(join(PROJECT_ROOT, 'messages', `${locale}.json`), 'utf8');
}

describe('trilingual catalogues', () => {
	it('ships three separately translated catalogues, not copies of Russian', () => {
		const ru = rawCatalogue('ru');
		expect(rawCatalogue('be'), 'be.json is still the Russian catalogue').not.toBe(ru);
		expect(rawCatalogue('en'), 'en.json is still the Russian catalogue').not.toBe(ru);
		expect(rawCatalogue('be')).not.toBe(rawCatalogue('en'));
	});

	it('serves an English catalogue without Cyrillic characters', () => {
		const serialized = JSON.stringify(catalogues.en);
		const firstMatch = serialized.match(CYRILLIC);
		expect(
			firstMatch,
			`en.json still contains Cyrillic copy near "${serialized.slice(
				Math.max(0, (firstMatch?.index ?? 0) - 40),
				(firstMatch?.index ?? 0) + 40,
			)}"`,
		).toBeNull();
	});

	it('serves a Belarusian catalogue with Belarusian orthography', () => {
		expect(BELARUSIAN_MARKERS.test(JSON.stringify(catalogues.be))).toBe(true);
	});

	it('keeps identical structure across the three catalogues', () => {
		const reference = shapeOf(catalogues.ru);
		for (const locale of locales) {
			expect(
				shapeOf(catalogues[locale]),
				`${locale}.json shape differs from ru.json`,
			).toEqual(reference);
		}
	});

	it('keeps ICU placeholders identical across the three catalogues', () => {
		const reference = placeholdersOf(catalogues.ru);
		for (const locale of locales) {
			const actual = placeholdersOf(catalogues[locale]);
			expect([...actual.entries()], `${locale}: ICU placeholders differ`).toEqual([
				...reference.entries(),
			]);
		}
	});

	it('contains no leftover placeholder copy', () => {
		for (const locale of locales) {
			const serialized = JSON.stringify(catalogues[locale]);
			for (const placeholder of [
				'TODO',
				'Lorem ipsum',
				'PLACEHOLDER',
				'TRANSLATE ME',
				'xxxx',
			]) {
				expect(serialized, `${locale}.json contains "${placeholder}"`).not.toContain(
					placeholder,
				);
			}
		}
	});
});

describe('language-independent facts', () => {
	it('keeps the same opening time in every locale', () => {
		const openingTime = hours[0].open;
		for (const locale of locales) {
			expect(
				stringAt(catalogues[locale], 'common.openFrom'),
				`${locale}.common.openFrom`,
			).toContain(openingTime);
		}
	});

	it('ships seven localized weekday labels in every locale', () => {
		for (const locale of locales) {
			const weekdays = catalogues[locale] as {weekdays?: unknown};
			expect(Array.isArray(weekdays.weekdays), `${locale}.weekdays`).toBe(true);
			expect(weekdays.weekdays as unknown[]).toHaveLength(hours.length);
			for (const label of weekdays.weekdays as unknown[]) {
				expect(isNonEmptyString(label), `${locale}: empty weekday label`).toBe(true);
			}
		}
	});

	it('serves a non-empty accessibility label set in every locale', () => {
		const keys = [
			'skipToContent',
			'mainNav',
			'footerNav',
			'openMenu',
			'closeMenu',
			'language',
			'gallery',
			'galleryOpen',
			'galleryClose',
			'galleryPrev',
			'galleryNext',
			'external',
		];
		for (const locale of locales) {
			for (const key of keys) {
				expect(
					isNonEmptyString(stringAt(catalogues[locale], `a11y.${key}`)),
					`${locale}: a11y.${key}`,
				).toBe(true);
			}
		}
	});
});

describe('locale routing', () => {
	it('routes always use a locale prefix without a cookie', () => {
		expect(routing.locales).toEqual([...locales]);
		expect(routing.defaultLocale).toBe('ru');
		expect(routing.localePrefix).toBe('always');
		expect(routing.localeCookie).toBe(false);
		expect(routing.alternateLinks).toBe(true);
	});

	it('names every locale for the language switcher', () => {
		for (const locale of locales) {
			expect(localeNames[locale].native.trim().length).toBeGreaterThan(2);
			expect(localeNames[locale].short).toBe(locale.toUpperCase());
		}
	});
});
