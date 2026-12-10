/**
 * Message-catalogue helpers shared by the Vitest suites.
 *
 * The three catalogues must mirror each other; these helpers read them as
 * `unknown` so a missing or mistyped key fails the specific expectation with a
 * readable message instead of breaking the TypeScript build of the tests.
 */

import {locales, type Locale} from '@/i18n/routing';
import ru from '../../messages/ru.json';
import be from '../../messages/be.json';
import en from '../../messages/en.json';

export const catalogues: Record<Locale, unknown> = {ru, be, en};

export {locales};

/** Reads a dotted path from a message catalogue; `undefined` when missing. */
export function lookup(catalogue: unknown, path: string): unknown {
	let current: unknown = catalogue;
	for (const segment of path.split('.')) {
		if (current === null || typeof current !== 'object') return undefined;
		current = (current as Record<string, unknown>)[segment];
	}
	return current;
}

export function stringAt(catalogue: unknown, path: string): string {
	const value = lookup(catalogue, path);
	if (typeof value !== 'string') throw new Error(`expected string at "${path}"`);
	return value;
}

export function arrayAt(catalogue: unknown, path: string): unknown[] {
	const value = lookup(catalogue, path);
	if (!Array.isArray(value)) throw new Error(`expected array at "${path}"`);
	return value;
}

/** Type guard: the value is a non-empty string. */
export function isNonEmptyString(value: unknown): value is string {
	return typeof value === 'string' && value.trim().length > 0;
}
