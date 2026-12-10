import {describe, expect, it} from 'vitest';
import {join} from 'node:path';
import {PROJECT_ROOT, readText, walkFiles} from './helpers/media-files';

/**
 * Privacy and third-party isolation tests.
 *
 * The site promises no cookies, no analytics, no third-party scripts and no
 * hotlinked Instagram CDN media. These checks scan everything that can end up in
 * the served pages — `src/`, `messages/` and the text assets in `public/` — for
 * forbidden hosts and for http(s) URLs outside the documented allow-list.
 */

const SRC_DIR = join(PROJECT_ROOT, 'src');
const MESSAGES_DIR = join(PROJECT_ROOT, 'messages');
const PUBLIC_DIR = join(PROJECT_ROOT, 'public');

const SCANNED_FILES = [
	...walkFiles(SRC_DIR, {extensions: ['.ts', '.tsx', '.css', '.mjs', '.js']}),
	...walkFiles(MESSAGES_DIR, {extensions: ['.json']}),
	...walkFiles(PUBLIC_DIR, {
		extensions: ['.svg', '.json', '.txt', '.css', '.html', '.js', '.webmanifest', '.xml'],
	}),
];

/** Allowed external hosts: contact channels, maps, schema.org and the studio. */
const ALLOWED_HOSTS = new Set([
	'www.instagram.com',
	'instagram.com',
	'schema.org',
	'www.google.com',
	'google.com',
	'yandex.by',
	'www.openstreetmap.org',
	'www.w3.org',
	'mell-lounge.vercel.app',
	'digital-belarus.vercel.app',
	'kuzminklk.vercel.app',
]);

const FORBIDDEN_SIGNATURES: {label: string; pattern: RegExp}[] = [
	{label: 'Instagram CDN hotlink', pattern: /cdninstagram\.com/i},
	{label: 'Facebook CDN hotlink', pattern: /fbcdn\.net/i},
	{label: 'Google Fonts CDN', pattern: /fonts\.(?:googleapis|gstatic)\.com/i},
	{label: 'Google Tag Manager', pattern: /googletagmanager\.com|gtag\s*\(/i},
	{label: 'Google Analytics', pattern: /google-analytics\.com|analytics\.google\.com/i},
	{label: 'DoubleClick', pattern: /doubleclick\.net/i},
	{label: 'Yandex Metrica', pattern: /mc\.yandex\.ru|yandex\.ru\/metrika/i},
	{label: 'Facebook Pixel', pattern: /connect\.facebook\.net|fbq\s*\(/i},
	{label: 'Hotjar', pattern: /hotjar\.com/i},
	{label: 'Sentry', pattern: /sentry\.io|sentry-cdn/i},
	{label: 'Segment', pattern: /segment\.(?:io|com)/i},
	{label: 'external script tag', pattern: /<script[^>]+\bsrc\s*=/i},
	{label: 'next/script import', pattern: /from\s+['"]next\/script['"]/},
];

/** Reports `file:line: text` for every line matching `pattern`. */
function scanLines(pattern: RegExp): string[] {
	const matcher = new RegExp(pattern.source, pattern.flags.replace('g', ''));
	const hits: string[] = [];
	for (const file of SCANNED_FILES) {
		const relative = file.replace(`${PROJECT_ROOT}/`, '');
		const lines = readText(file).split('\n');
		for (const [index, line] of lines.entries()) {
			if (matcher.test(line)) {
				hits.push(`${relative}:${index + 1}: ${line.trim().slice(0, 160)}`);
			}
		}
	}
	return hits;
}

/** All http(s) URLs in the scanned files, ignoring interpolated templates. */
function scannedUrls(): {url: string; file: string}[] {
	const pattern = /https?:\/\/[^\s"'`)<>\]]+/g;
	const found: {url: string; file: string}[] = [];
	for (const file of SCANNED_FILES) {
		const text = readText(file);
		for (const match of text.match(pattern) ?? []) {
			if (match.includes('${')) continue;
			found.push({url: match.replace(/[.,;:]+$/, ''), file});
		}
	}
	return found;
}

describe('third-party isolation', () => {
	for (const signature of FORBIDDEN_SIGNATURES) {
		it(`contains no ${signature.label}`, () => {
			expect(scanLines(signature.pattern)).toEqual([]);
		});
	}

	it('only links to documented external hosts', () => {
		const unexpected = scannedUrls()
			.filter(({url}) => {
				try {
					return !ALLOWED_HOSTS.has(new URL(url).host);
				} catch {
					return true;
				}
			})
			.map(({url, file}) => `${file.replace(`${PROJECT_ROOT}/`, '')}: ${url}`);
		expect(unexpected).toEqual([]);
	});

	it('uses https for every external link except the SVG namespace', () => {
		const insecure = scannedUrls()
			.filter(({url}) => {
				if (url.startsWith('https://')) return false;
				return !url.startsWith('http://www.w3.org/');
			})
			.map(({url, file}) => `${file.replace(`${PROJECT_ROOT}/`, '')}: ${url}`);
		expect(insecure).toEqual([]);
	});

	it('does not reference cookies, storage or browser persistence APIs', () => {
		for (const pattern of [
			/document\.cookie/,
			/window\.localStorage/,
			/window\.sessionStorage/,
			/\blocalStorage\./,
			/\bsessionStorage\./,
			/\bindexedDB\b/,
		]) {
			expect(scanLines(pattern)).toEqual([]);
		}
	});

	it('keeps the single inline script limited to JSON-LD structured data', () => {
		const scriptLines = scanLines(/<script/);
		expect(scriptLines).toHaveLength(1);
		expect(scriptLines[0]).toContain('src/app/[locale]/layout.tsx');
		expect(scanLines(/type="application\/ld\+json"/)).toHaveLength(1);
		expect(scanLines(/dangerouslySetInnerHTML/)).toHaveLength(1);
	});

	it('does not embed iframes or third-party embeds', () => {
		expect(scanLines(/<iframe/i)).toEqual([]);
		expect(scanLines(/<embed/i)).toEqual([]);
		expect(scanLines(/<object/i)).toEqual([]);
	});

	it('ships every target="_blank" link with rel="noreferrer"', () => {
		const blankTargets = scanLines(/target="_blank"/).length;
		const safeRel = scanLines(/rel="noreferrer"/).length;
		expect(blankTargets).toBeGreaterThan(0);
		expect(safeRel).toBe(blankTargets);
	});

	it('does not put URLs in the message catalogues', () => {
		const urls = scannedUrls().filter(({file}) => file.includes('/messages/'));
		expect(urls).toEqual([]);
	});

	it('loads webfonts only from the local /fonts directory', () => {
		const cssFiles = SCANNED_FILES.filter((file) => file.endsWith('.css'));
		const externalFont = cssFiles
			.map((file) => ({file, text: readText(file)}))
			.flatMap(({file, text}) =>
				(text.match(/url\(\s*['"]?(https?:\/\/[^)'"]+)/g) ?? []).map(
					(match) => `${file.replace(`${PROJECT_ROOT}/`, '')}: ${match}`,
				),
			);
		expect(externalFont).toEqual([]);
	});
});
