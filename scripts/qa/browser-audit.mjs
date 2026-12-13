#!/usr/bin/env node
/**
 * Headless-Chrome QA audit for the Mell site.
 *
 * Drives one Chrome instance over the DevTools protocol (no new npm
 * dependencies — the global `WebSocket` in Node is enough) and measures, for
 * every locale × route of a running production build:
 *
 * - HTTP status, `<html lang>`, single `<h1>`, `<title>`, meta description;
 * - canonical URL, hreflang alternates, Open Graph and Twitter metadata;
 * - JSON-LD structured data (BarOrPub, phone, geo, opening hours);
 * - local-only network requests (no third-party hosts) and console errors;
 * - images have alt text and actually decode (no broken files);
 * - `tel:` links, Instagram links with `rel="noreferrer"`;
 * - landmarks and the Chrome accessibility tree (empty link/button names);
 * - horizontal overflow at 390 / 768 / 1024 / 1440 px;
 * - WCAG colour-contrast spot checks on representative text elements;
 * - keyboard behaviour of the mobile menu, gallery lightbox and reduced motion;
 * - screenshots at 1440×900 and 390×844 into `.cache/qa/screens/`.
 *
 * Usage:
 *   node scripts/qa/browser-audit.mjs --base http://127.0.0.1:3456
 *   node scripts/qa/browser-audit.mjs --base https://mell-lounge.vercel.app \
 *     --site https://mell-lounge.vercel.app --out .cache/qa/production
 *
 * The `--site` origin is the production URL that canonical/hreflang/OG metadata
 * must use; it defaults to the canonical Mell domain. The script never writes
 * outside the output directory and never touches the repository.
 */

import {spawn} from 'node:child_process';
import net from 'node:net';
import {mkdir, writeFile} from 'node:fs/promises';
import {existsSync, readFileSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const CHROME = process.env.QA_CHROME ?? '/usr/bin/google-chrome';
/** Fresh profile per run: a SIGKILLed Chrome leaves a locked profile behind. */
const CHROME_PROFILE = `/tmp/qa-chrome-audit-${process.pid}`;

/** Catalogue namespaces that own each route's title/description. */
const PAGE_NAMESPACES = {
	home: 'meta',
	play: 'play.meta',
	menu: 'menuPage.meta',
	events: 'eventsPage.meta',
	gallery: 'galleryPage.meta',
	visit: 'visitPage.meta',
};

/** The venue is closed on Tuesday and Wednesday, so JSON-LD exposes five days. */
const EXPECTED_OPENING_HOURS = 5;

/** v2 release baseline (from the v2 QA report) used for the v3 reduction metrics. */
const V2_BASELINE = {
	home: {height: 10437, bands: 7, tickers: 4, stickers: 20, ctaBars: 11, prints: 12},
	heights: {home: 10437, play: 6728, menu: 6308, events: 4594, gallery: 5713, visit: 4720},
};

/** v3 "Paper & Ink" hard budgets (docs/design/visual-language.md). */
const V3_BUDGETS = {
	home: {
		maxBands: 6,
		minHeight: 5600,
		maxHeight: 7400,
		minReduction: 0.3,
		maxTickers: 1,
		maxStickers: 6,
		maxCtaBars: 4,
		maxPrints: 6,
	},
	band: {maxStars: 1, maxStickerLabels: 2, maxStamps: 1, maxTapes: 1, maxCropmarks: 1},
	page: {maxBands: 4, maxOxbloodElements: 1, maxOutlineTitles: 1},
};

function readCatalogue(locale) {
	return JSON.parse(readFileSync(join(ROOT, 'messages', `${locale}.json`), 'utf8'));
}

function lookup(object, path) {
	let current = object;
	for (const segment of path.split('.')) {
		if (current === null || typeof current !== 'object') return undefined;
		current = current[segment];
	}
	return current;
}

const LOCALES = ['ru', 'be', 'en'];
const ROUTES = [
	{name: 'home', path: ''},
	{name: 'play', path: '/play'},
	{name: 'menu', path: '/menu'},
	{name: 'events', path: '/events'},
	{name: 'gallery', path: '/gallery'},
	{name: 'visit', path: '/visit'},
];
const NOT_FOUND_PROBES = ['/ru/this-route-does-not-exist', '/de', '/'];

const VIEWPORTS = [
	{width: 1440, height: 900, label: '1440'},
	{width: 1024, height: 768, label: '1024'},
	{width: 768, height: 1024, label: '768'},
	{width: 390, height: 844, label: '390'},
];

const REQUIRED_HEADERS = [
	'x-content-type-options',
	'x-frame-options',
	'referrer-policy',
	'permissions-policy',
];

const ALLOWED_EXTERNAL_HOSTS = new Set([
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

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function parseArgs(argv) {
	const options = {
		base: process.env.QA_BASE_URL ?? 'http://127.0.0.1:3456',
		site: process.env.QA_SITE_ORIGIN ?? 'https://mell-lounge.vercel.app',
		out: process.env.QA_OUT_DIR ?? '.cache/qa',
		locales: LOCALES,
		routes: ROUTES.map((route) => route.name),
		chromePort: Number(process.env.QA_CHROME_PORT ?? 9333),
		prewarm: true,
		fullPage: false,
	};
	for (let index = 0; index < argv.length; index += 1) {
		const argument = argv[index];
		const value = () => {
			index += 1;
			return argv[index];
		};
		if (argument === '--base') options.base = value();
		else if (argument === '--site') options.site = value();
		else if (argument === '--out') options.out = value();
		else if (argument === '--port') options.chromePort = Number(value());
		else if (argument === '--no-prewarm') options.prewarm = false;
		else if (argument === '--fullpage') options.fullPage = true;
		else if (argument === '--locales') options.locales = value().split(',');
		else if (argument === '--routes') options.routes = value().split(',');
		else if (argument === '--help') {
			console.log('See the header of scripts/qa/browser-audit.mjs for usage.');
			process.exit(0);
		}
	}
	return options;
}

// ---------------------------------------------------------------------------
// Minimal Chrome DevTools Protocol client
// ---------------------------------------------------------------------------

class CdpClient {
	constructor(webSocketUrl) {
		this.pending = new Map();
		this.listeners = new Map();
		this.nextId = 1;
		this.socket = new WebSocket(webSocketUrl);
		this.ready = new Promise((resolveReady, rejectReady) => {
			this.socket.addEventListener('open', () => resolveReady());
			this.socket.addEventListener('error', () =>
				rejectReady(new Error('CDP websocket failed to open')),
			);
		});
		this.socket.addEventListener('message', (event) => {
			const message = JSON.parse(event.data);
			if (message.id !== undefined) {
				const entry = this.pending.get(message.id);
				if (!entry) return;
				this.pending.delete(message.id);
				if (message.error)
					entry.reject(new Error(`${message.error.message} (${message.method ?? ''})`));
				else entry.resolve(message.result);
				return;
			}
			for (const listener of this.listeners.get(message.method) ?? []) {
				listener(message.params ?? {}, message.sessionId);
			}
		});
	}

	send(method, params = {}, sessionId) {
		const id = this.nextId;
		this.nextId += 1;
		const payload = {id, method, params};
		if (sessionId) payload.sessionId = sessionId;
		return new Promise((resolveSend, rejectSend) => {
			this.pending.set(id, {resolve: resolveSend, reject: rejectSend});
			this.socket.send(JSON.stringify(payload));
			setTimeout(() => {
				if (this.pending.has(id)) {
					this.pending.delete(id);
					rejectSend(new Error(`CDP timeout: ${method}`));
				}
			}, 150_000);
		});
	}

	on(method, listener) {
		if (!this.listeners.has(method)) this.listeners.set(method, []);
		this.listeners.get(method).push(listener);
		return () => {
			const list = this.listeners.get(method) ?? [];
			const index = list.indexOf(listener);
			if (index >= 0) list.splice(index, 1);
		};
	}

	waitFor(method, {sessionId, timeout = 60_000} = {}) {
		return new Promise((resolveWait, rejectWait) => {
			const timer = setTimeout(() => {
				off();
				rejectWait(new Error(`timeout waiting for ${method}`));
			}, timeout);
			const off = this.on(method, (params, eventSessionId) => {
				if (sessionId && eventSessionId !== sessionId) return;
				clearTimeout(timer);
				off();
				resolveWait(params);
			});
		});
	}

	close() {
		try {
			this.socket.close();
		} catch {
			// already closed
		}
	}
}

/** First TCP port on 127.0.0.1 that nothing is listening on. */
async function findFreePort(startPort) {
	for (let port = startPort; port < startPort + 80; port += 1) {
		const free = await new Promise((resolveFree) => {
			const server = net.createServer();
			server.once('error', () => resolveFree(false));
			server.once('listening', () => server.close(() => resolveFree(true)));
			server.listen(port, '127.0.0.1');
		});
		if (free) return port;
	}
	throw new Error(`no free DevTools port near ${startPort}`);
}

async function launchChrome(port) {
	if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}`);
	rmSync(CHROME_PROFILE, {recursive: true, force: true});
	const child = spawn(
		CHROME,
		[
			'--headless=new',
			'--no-sandbox',
			'--disable-gpu',
			'--hide-scrollbars',
			'--disable-dev-shm-usage',
			'--no-first-run',
			'--no-default-browser-check',
			'--disable-background-networking',
			'--disable-component-update',
			'--disable-sync',
			'--disable-extensions',
			'--mute-audio',
			`--remote-debugging-port=${port}`,
			`--user-data-dir=${CHROME_PROFILE}`,
			'about:blank',
		],
		{stdio: ['ignore', 'ignore', 'pipe']},
	);
	let stderr = '';
	child.stderr?.on('data', (chunk) => {
		stderr = `${stderr}${chunk}`.slice(-4000);
	});
	let exited = false;
	child.once('exit', () => {
		exited = true;
	});
	for (let attempt = 0; attempt < 100; attempt += 1) {
		if (exited) break;
		try {
			const response = await fetch(`http://127.0.0.1:${port}/json/version`);
			if (response.ok) {
				const version = await response.json();
				if (version.webSocketDebuggerUrl?.includes(`:${port}/`)) {
					return {process: child, version};
				}
			}
		} catch {
			// not up yet
		}
		await sleep(150);
	}
	child.kill('SIGKILL');
	rmSync(CHROME_PROFILE, {recursive: true, force: true});
	throw new Error(
		`Chrome did not expose the DevTools endpoint on port ${port}. stderr: ${stderr.slice(-800)}`,
	);
}

async function openPageTarget(port) {
	const response = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {
		method: 'PUT',
	});
	if (!response.ok) throw new Error(`cannot create Chrome target: ${response.status}`);
	return response.json();
}

// ---------------------------------------------------------------------------
// In-page audit expressions
// ---------------------------------------------------------------------------

/**
 * Collected inside the browser. Returns a plain JSON object describing the DOM
 * state that the Node process asserts against.
 */
function domAuditFn() {
	const text = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
	const links = [...document.querySelectorAll('a[href]')].map((link) => ({
		href: link.getAttribute('href'),
		text: text(link).slice(0, 120),
		target: link.getAttribute('target'),
		rel: link.getAttribute('rel'),
		ariaLabel: link.getAttribute('aria-label'),
		lang: link.getAttribute('lang'),
	}));
	const imageElements = [...document.querySelectorAll('img')];
	const images = imageElements.map((image) => ({
		src: image.getAttribute('src'),
		alt: image.getAttribute('alt'),
		width: image.naturalWidth,
		height: image.naturalHeight,
		complete: image.complete,
	}));
	const metas = {};
	for (const meta of document.querySelectorAll('meta[property], meta[name]')) {
		const key = meta.getAttribute('property') ?? meta.getAttribute('name');
		if (key && metas[key] === undefined) metas[key] = meta.getAttribute('content');
	}
	const linkTags = [...document.querySelectorAll('link[rel]')].map((link) => ({
		rel: link.getAttribute('rel'),
		href: link.getAttribute('href'),
		hreflang: link.getAttribute('hreflang'),
		as: link.getAttribute('as'),
	}));
	const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => ({
		level: Number(heading.tagName.slice(1)),
		text: text(heading).slice(0, 120),
	}));
	const noAlt = images.filter((image) => image.alt === null).length;
	const selectors = {
		header: 'header',
		main: 'main',
		footer: 'footer',
		nav: 'nav',
		skipLink: 'a.skip-link',
		menuToggle: 'button[aria-controls]',
		jsonLd: 'script[type="application/ld+json"]',
	};
	const landmarks = {};
	for (const [key, selector] of Object.entries(selectors)) {
		landmarks[key] = document.querySelectorAll(selector).length;
	}
	const jsonLd = [];
	for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
		try {
			jsonLd.push(JSON.parse(script.textContent ?? 'null'));
		} catch (error) {
			jsonLd.push({parseError: String(error)});
		}
	}
	const bodyRect = document.body.getBoundingClientRect();
	return {
		lang: document.documentElement.getAttribute('lang'),
		title: document.title,
		description: metas.description ?? null,
		canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
		hreflang: linkTags
			.filter((link) => link.rel === 'alternate' && link.hreflang)
			.map((link) => ({lang: link.hreflang, href: link.href})),
		og: {
			title: metas['og:title'] ?? null,
			description: metas['og:description'] ?? null,
			url: metas['og:url'] ?? null,
			image: metas['og:image'] ?? null,
			imageWidth: metas['og:image:width'] ?? null,
			imageHeight: metas['og:image:height'] ?? null,
			type: metas['og:type'] ?? null,
			siteName: metas['og:site_name'] ?? null,
			locale: metas['og:locale'] ?? null,
		},
		twitter: {
			card: metas['twitter:card'] ?? null,
			title: metas['twitter:title'] ?? null,
			image: metas['twitter:image'] ?? null,
		},
		viewport: metas.viewport ?? null,
		themeColor: metas['theme-color'] ?? null,
		scripts: [...document.querySelectorAll('script')].map((script) => ({
			src: script.getAttribute('src'),
			type: script.getAttribute('type'),
		})),
		stylesheets: linkTags.filter((link) => link.rel === 'stylesheet').map((link) => link.href),
		preloads: linkTags.filter((link) => link.rel === 'preload'),
		links: {
			total: links.length,
			tel: links.filter((link) => link.href?.startsWith('tel:')),
			external: links.filter((link) => /^https?:\/\//.test(link.href ?? '')),
			blankTargets: links.filter((link) => link.target === '_blank'),
		},
		images: {
			total: images.length,
			srcs: imageElements.map((image) => image.getAttribute('src')),
			missingAlt: noAlt,
			emptyAlt: images.filter((image) => image.alt === '').length,
			broken: images.filter(
				(image) => image.complete && (image.width === 0 || image.height === 0),
			),
			pending: images.filter((image) => !image.complete).length,
			external: images.filter((image) => /^https?:\/\//.test(image.src ?? '')),
		},
		headings,
		landmarks,
		jsonLd,
		mainText: text(document.querySelector('main')).slice(0, 400),
		skipLinkText: text(document.querySelector('a.skip-link')),
		skipLinkHref: document.querySelector('a.skip-link')?.getAttribute('href') ?? null,
		docScrollWidth: document.documentElement.scrollWidth,
		docClientWidth: document.documentElement.clientWidth,
		bodyScrollWidth: bodyRect.width,
		bodyOverflowX: getComputedStyle(document.body).overflowX,
		htmlOverflowX: getComputedStyle(document.documentElement).overflowX,
		activeElement: text(document.activeElement).slice(0, 80),
		scrollY: Math.round(window.scrollY),
		scrollHeight: document.documentElement.scrollHeight,
		innerWidth: window.innerWidth,
		innerHeight: window.innerHeight,
		fonts: {
			status: document.fonts.status,
			checks: [
				['Oswald', '700 32px Oswald'],
				['Unbounded', '700 32px Unbounded'],
				['Golos Text', '400 16px "Golos Text"'],
				['JetBrains Mono', '400 12px "JetBrains Mono"'],
				['Caveat', '400 24px Caveat'],
			].map(([family, font]) => ({family, ok: document.fonts.check(font)})),
		},
		perf: (() => {
			const navigation = performance.getEntriesByType('navigation')[0];
			const resources = performance.getEntriesByType('resource');
			const byType = {};
			let transfer = 0;
			for (const resource of resources) {
				transfer += resource.transferSize ?? 0;
				const type = resource.initiatorType || 'other';
				byType[type] = (byType[type] ?? 0) + 1;
			}
			const paints = Object.fromEntries(
				performance
					.getEntriesByType('paint')
					.map((entry) => [entry.name, Math.round(entry.startTime)]),
			);
			return {
				ttfb: navigation ? Math.round(navigation.responseStart) : null,
				domContentLoaded: navigation
					? Math.round(navigation.domContentLoadedEventEnd)
					: null,
				load: navigation ? Math.round(navigation.loadEventEnd) : null,
				fcp: paints['first-contentful-paint'] ?? null,
				lcp: typeof window.__qa_lcp === 'number' ? window.__qa_lcp : null,
				cls:
					typeof window.__qa_cls === 'number'
						? Math.round(window.__qa_cls * 1000) / 1000
						: null,
				requests: resources.length,
				transferKb: Math.round(transfer / 1024),
				byType,
			};
		})(),
	};
}

/**
 * Broad poster contrast scan: every visible element that directly holds text is
 * measured against its effective (blended) background. This covers the v2 bands
 * (cream on ink, ink on paper, cream on billiard red, ink on loud red, gold micro
 * labels) instead of the v1 fixed selector list. Decorative aria-hidden text is
 * excluded, and text over photography is flagged unmeasurable rather than failed.
 */
const CONTRAST_FN = () => {
	const parse = (value) => {
		const match = value.match(/rgba?\(([^)]+)\)/);
		if (!match) return null;
		const parts = match[1].split(',').map((part) => Number(part.trim()));
		if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
		return {r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1};
	};
	const blend = (top, bottom) => {
		if (!top) return bottom;
		const alpha = top.a;
		return {
			r: top.r * alpha + bottom.r * (1 - alpha),
			g: top.g * alpha + bottom.g * (1 - alpha),
			b: top.b * alpha + bottom.b * (1 - alpha),
			a: 1,
		};
	};
	const backgroundOf = (element) => {
		let node = element;
		let background = {r: 247, g: 239, b: 226, a: 1};
		let hasImage = false;
		while (node && node !== document.documentElement) {
			const style = getComputedStyle(node);
			if (style.backgroundImage && style.backgroundImage !== 'none') hasImage = true;
			const parsed = parse(style.backgroundColor);
			if (parsed && parsed.a > 0) {
				background = blend(parsed, background);
				break;
			}
			node = node.parentElement;
		}
		return {background, hasImage};
	};
	const samples = [];
	const seen = new Set();
	for (const element of document.querySelectorAll('body *')) {
		if (element.closest('[aria-hidden="true"]')) continue;
		const className = element.getAttribute('class') ?? '';
		if (element.classList.contains('sr-only') || element.classList.contains('skip-link'))
			continue;
		const directText = [...element.childNodes]
			.filter((node) => node.nodeType === 3)
			.map((node) => node.textContent ?? '')
			.join(' ')
			.replace(/\s+/g, ' ')
			.trim();
		if (directText.length === 0) continue;
		const style = getComputedStyle(element);
		if (style.visibility === 'hidden' || style.display === 'none') continue;
		const rect = element.getBoundingClientRect();
		if (rect.width < 2 || rect.height < 2) continue;
		const foreground = parse(style.color);
		if (!foreground || foreground.a < 0.05) continue;
		const fill = parse(style.webkitTextFillColor ?? '');
		if (fill && fill.a < 0.05) continue;
		const key = `${element.tagName}|${className}|${directText.slice(0, 20)}|${foreground.r}`;
		if (seen.has(key)) continue;
		seen.add(key);
		const {background, hasImage} = backgroundOf(element);
		samples.push({
			tag: element.tagName.toLowerCase(),
			className: className.split(' ').slice(0, 2).join(' ').slice(0, 60),
			text: directText.slice(0, 40),
			foreground,
			background,
			backgroundFromImage: hasImage,
			fontSize: Number.parseFloat(style.fontSize) || 16,
			fontWeight: Number(style.fontWeight) || 400,
			opacity: Number(style.opacity) || 1,
		});
	}
	const stride = Math.max(1, Math.ceil(samples.length / 500));
	return samples.filter((_, index) => index % stride === 0);
};

/**
 * Scrolls through the page so lazy `next/image` elements enter the viewport,
 * then waits for every image to finish loading/decoding. Returns a short
 * summary; broken images are counted afterwards from `naturalWidth`.
 */
const WARM_IMAGES_FN = async () => {
	const step = Math.max(160, Math.round(window.innerHeight * 0.6));
	const pause = (delay) =>
		new Promise((done) => {
			setTimeout(done, delay);
		});
	// Two passes: the first triggers lazy loading, the second lets the on-demand
	// image optimizer finish before the page is captured.
	for (let pass = 0; pass < 2; pass += 1) {
		for (let y = 0; y < document.body.scrollHeight + step && y < step * 80; y += step) {
			window.scrollTo({top: y, left: 0, behavior: 'instant'});
			await pause(pass === 0 ? 120 : 160);
		}
	}
	// Ask the remaining lazy images to load now that they have been in view.
	for (const image of document.images) {
		if (image.loading === 'lazy') image.loading = 'eager';
	}
	window.scrollTo({top: 0, left: 0, behavior: 'instant'});
	await pause(300);
	await Promise.all(
		[...document.images].map((image) =>
			Promise.race([
				new Promise((done) => {
					if (image.complete) return done(null);
					image.addEventListener('load', () => done(null), {once: true});
					image.addEventListener('error', () => done(null), {once: true});
					return undefined;
				}),
				pause(20_000),
			]),
		),
	);
	return {
		total: document.images.length,
		loaded: [...document.images].filter((image) => image.complete && image.naturalWidth > 0)
			.length,
		broken: [...document.images].filter((image) => image.complete && image.naturalWidth === 0)
			.length,
	};
};

/** Opens the mobile menu, retrying until React has hydrated and the panel opens. */
const OPEN_MENU_FN = async () => {
	const toggle = document.querySelector('button[aria-controls]');
	if (!toggle) return {error: 'menu toggle not found'};
	for (let attempt = 0; attempt < 30; attempt += 1) {
		toggle.click();
		await new Promise((done) => setTimeout(done, 150));
		if (toggle.getAttribute('aria-expanded') === 'true')
			return {opened: true, attempts: attempt + 1};
	}
	return {opened: false, error: 'menu did not open after retries'};
};

/** Opens the gallery lightbox, retrying until React has hydrated. */
const OPEN_LIGHTBOX_FN = async () => {
	const trigger = document.querySelector('button[aria-haspopup="dialog"]');
	if (!trigger) return {error: 'lightbox trigger not found'};
	for (let attempt = 0; attempt < 30; attempt += 1) {
		trigger.click();
		await new Promise((done) => setTimeout(done, 150));
		if (document.querySelector('[role="dialog"]')) return {opened: true, attempts: attempt + 1};
	}
	return {opened: false, error: 'lightbox did not open after retries'};
};

/** Installed before navigation so LCP/CLS are measured from the first paint. */
const PERF_OBSERVER_SCRIPT = `
window.__qa_lcp = null;
window.__qa_cls = 0;
try {
	new PerformanceObserver((list) => {
		const entries = list.getEntries();
		const last = entries[entries.length - 1];
		if (last) window.__qa_lcp = Math.round(last.startTime);
	}).observe({type: 'largest-contentful-paint', buffered: true});
} catch (error) {}
try {
	new PerformanceObserver((list) => {
		for (const entry of list.getEntries()) {
			if (!entry.hadRecentInput) window.__qa_cls += entry.value;
		}
	}).observe({type: 'layout-shift', buffered: true});
} catch (error) {}
`;

const MOBILE_MENU_FN = async () => {
	const toggle = document.querySelector('button[aria-controls]');
	const panelId = toggle?.getAttribute('aria-controls');
	const panel = panelId ? document.getElementById(panelId) : null;
	if (!toggle || !panel) return {error: 'menu toggle or panel not found'};
	const state = () => ({
		inert: panel.inert,
		ariaHidden: panel.getAttribute('aria-hidden'),
		expanded: toggle.getAttribute('aria-expanded'),
		bodyOverflow: document.body.style.overflow,
		focusInsidePanel: panel.contains(document.activeElement),
		focusOnToggle: document.activeElement === toggle,
	});
	const closedState = state();
	let opened = false;
	for (let attempt = 0; attempt < 30 && !opened; attempt += 1) {
		toggle.click();
		await new Promise((done) => setTimeout(done, 150));
		opened = toggle.getAttribute('aria-expanded') === 'true';
	}
	if (!opened) return {error: 'menu did not open after retries', closedState};
	await new Promise((done) => setTimeout(done, 250));
	const openState = state();
	document.dispatchEvent(
		new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}),
	);
	await new Promise((done) => setTimeout(done, 350));
	const afterEscape = state();
	return {panelId, closedState, openState, afterEscape};
};

const LIGHTBOX_FN = async () => {
	const trigger = document.querySelector('button[aria-haspopup="dialog"]');
	if (!trigger) return {error: 'lightbox trigger not found'};
	let dialog = null;
	for (let attempt = 0; attempt < 30 && !dialog; attempt += 1) {
		trigger.click();
		await new Promise((done) => setTimeout(done, 150));
		dialog = document.querySelector('[role="dialog"]');
	}
	if (!dialog) return {error: 'lightbox did not open after retries'};
	await new Promise((done) => setTimeout(done, 250));
	const labelledby = dialog.getAttribute('aria-labelledby');
	const caption = labelledby ? document.getElementById(labelledby)?.textContent : null;
	const counter = () =>
		dialog?.querySelector('figcaption')?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
	const captionElement = dialog.querySelector('figcaption .annotation');
	// The role="dialog" element is the scrim overlay; the readable card is the
	// nearest ancestor of the caption with an actual (non-transparent) fill.
	let dialogPanelBackground = null;
	let panelCursor = captionElement;
	while (panelCursor) {
		const backgroundColor = getComputedStyle(panelCursor).backgroundColor;
		if (
			backgroundColor &&
			backgroundColor !== 'rgba(0, 0, 0, 0)' &&
			backgroundColor !== 'transparent'
		) {
			dialogPanelBackground = backgroundColor;
			break;
		}
		panelCursor = panelCursor.parentElement;
	}
	const openedState = {
		captionColor: captionElement ? getComputedStyle(captionElement).color : null,
		captionFontSize: captionElement
			? Number.parseFloat(getComputedStyle(captionElement).fontSize)
			: null,
		dialogBackground: dialogPanelBackground ?? getComputedStyle(dialog).backgroundColor,
		exists: Boolean(dialog),
		modal: dialog.getAttribute('aria-modal'),
		labelledby,
		captionText: caption?.replace(/\s+/g, ' ').trim() ?? null,
		focusInside: dialog.contains(document.activeElement),
		focusedLabel: document.activeElement?.getAttribute('aria-label') ?? null,
		bodyOverflow: document.body.style.overflow,
		counter: counter(),
	};
	document.dispatchEvent(
		new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true, cancelable: true}),
	);
	await new Promise((done) => setTimeout(done, 300));
	const afterArrow = {counter: counter()};
	document.dispatchEvent(
		new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}),
	);
	await new Promise((done) => setTimeout(done, 350));
	const closedState = {
		exists: Boolean(document.querySelector('[role="dialog"]')),
		focusReturned: document.activeElement === trigger,
		bodyOverflow: document.body.style.overflow,
	};
	return {openedState, afterArrow, closedState};
};

const LOCALE_SWITCH_FN = async (targetLocale) => {
	const link = [...document.querySelectorAll(`header a[lang="${targetLocale}"]`)].find((anchor) =>
		anchor.getAttribute('href'),
	);
	if (!link) return {error: `no header language link for ${targetLocale}`};
	const before = location.pathname;
	link.click();
	for (let attempt = 0; attempt < 60; attempt += 1) {
		await new Promise((done) => setTimeout(done, 100));
		if (location.pathname.startsWith(`/${targetLocale}`)) break;
	}
	return {before, after: location.pathname, title: document.title};
};

const REDUCED_MOTION_FN = () => {
	const running = [];
	for (const element of document.querySelectorAll('body *')) {
		const style = getComputedStyle(element);
		if (
			style.animationName &&
			style.animationName !== 'none' &&
			style.animationPlayState === 'running'
		) {
			running.push({
				tag: element.tagName.toLowerCase(),
				className: (element.getAttribute('class') ?? '').slice(0, 60),
				animation: style.animationName,
			});
			if (running.length >= 12) break;
		}
	}
	const ticker = document.querySelector('.ticker__track');
	const marquee = document.querySelector('.marquee__track');
	const reveal = document.querySelector('[data-reveal]');
	return {
		runningAnimations: running,
		tickerAnimation: ticker ? getComputedStyle(ticker).animationName : null,
		marqueeAnimation: marquee ? getComputedStyle(marquee).animationName : null,
		revealOpacity: reveal ? getComputedStyle(reveal).opacity : null,
		revealVisibility: reveal ? getComputedStyle(reveal).visibility : null,
		revealed: reveal?.getAttribute('data-revealed') ?? null,
	};
};

/**
 * v3 "Paper & Ink" reduction inventory.
 *
 * Measures the deliberate reduction against the v2 release baseline (page
 * height, bands, tickers, stickers, CTA bars, monochrome print count) plus the
 * monochrome-print collage contract: cut-out/torn presence, no gold or large red
 * fills, at most one oxblood element per page, per-band ornament budgets,
 * clipped content at the sheet edge, giant headlines occluded by prints and
 * duplicated visible copy.
 */
const DESIGN_FN = () => {
	const decode = (source) => {
		let decoded = source || '';
		try {
			decoded = decodeURIComponent(decoded);
		} catch {
			// keep the raw URL
		}
		return decoded;
	};
	const parseColor = (value) => {
		const match = String(value).match(/rgba?\(([^)]+)\)/);
		if (!match) return null;
		const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
		if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
		return {r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1};
	};
	const isOxblood = (color) => {
		if (!color || color.a < 0.4) return false;
		return (
			color.r > 90 && color.r < 210 && color.g < 75 && color.b < 65 && color.r - color.g > 60
		);
	};
	const isGoldish = (color) => {
		if (!color || color.a < 0.4) return false;
		return (
			color.r > 140 &&
			color.g > 100 &&
			color.b < 130 &&
			color.r - color.b > 55 &&
			color.g - color.b > 25
		);
	};
	const count = (selector) => document.querySelectorAll(selector).length;
	const backdropImage = (image) => Boolean(image.closest('.stage-backdrop'));
	const sourceOf = (image) => decode(image.currentSrc || image.src || '');
	const allImages = [...document.querySelectorAll('img')];
	const contentImages = allImages.filter((image) => !backdropImage(image));
	const printImages = contentImages.filter((image) => sourceOf(image).includes('/images/print/'));
	const duotoneImages = contentImages.filter((image) =>
		sourceOf(image).includes('/images/duotone/'),
	);
	const fullColourImages = contentImages.filter(
		(image) =>
			sourceOf(image).includes('/images/') &&
			!sourceOf(image).includes('/images/print/') &&
			!sourceOf(image).includes('/images/duotone/'),
	);
	const sheet = document.querySelector('.sheet');
	const sheetRect = sheet ? sheet.getBoundingClientRect() : null;
	const clippedAtSheetTop = [];
	if (sheetRect) {
		for (const element of document.querySelectorAll('main figure, main img, main .cutout')) {
			if (element.tagName === 'IMG' && element.closest('figure, .cutout')) continue;
			const rect = element.getBoundingClientRect();
			if (
				rect.height > 0 &&
				rect.top < sheetRect.top - 1 &&
				rect.bottom > sheetRect.top + 2
			) {
				clippedAtSheetTop.push({
					tag: element.tagName.toLowerCase(),
					className: (element.getAttribute('class') ?? '').slice(0, 70),
					overhang: Math.round(sheetRect.top - rect.top),
				});
			}
			if (clippedAtSheetTop.length >= 6) break;
		}
	}
	const clippedByClipPath = [];
	for (const container of document.querySelectorAll('main *')) {
		const style = getComputedStyle(container);
		if (!style.clipPath || style.clipPath === 'none') continue;
		const box = container.getBoundingClientRect();
		if (box.width < 2 || box.height < 2) continue;
		for (const child of container.querySelectorAll('*')) {
			const rect = child.getBoundingClientRect();
			if (rect.width < 2 || rect.height < 2) continue;
			const outside =
				rect.top < box.top - 4 ||
				rect.bottom > box.bottom + 4 ||
				rect.left < box.left - 4 ||
				rect.right > box.right + 4;
			if (!outside) continue;
			const hasText = [...child.childNodes].some(
				(node) => node.nodeType === 3 && (node.textContent ?? '').trim().length > 0,
			);
			if (hasText) {
				clippedByClipPath.push({
					tag: child.tagName.toLowerCase(),
					className: (child.getAttribute('class') ?? '').slice(0, 60),
					container: (container.getAttribute('class') ?? '').slice(0, 60),
				});
				break;
			}
		}
		if (clippedByClipPath.length >= 6) break;
	}
	const occludedHeadlines = [];
	for (const heading of document.querySelectorAll('main h1, main h2, main .poster-title')) {
		if (heading.closest('[aria-hidden="true"]')) continue;
		const headRect = heading.getBoundingClientRect();
		if (headRect.width < 40 || headRect.height < 20) continue;
		const area = headRect.width * headRect.height;
		for (const overlay of document.querySelectorAll('main img, main figure, main .cutout')) {
			if (overlay.contains(heading) || heading.contains(overlay)) continue;
			const overlayRect = overlay.getBoundingClientRect();
			if (overlayRect.width < 10 || overlayRect.height < 10) continue;
			const ix = Math.max(
				0,
				Math.min(headRect.right, overlayRect.right) -
					Math.max(headRect.left, overlayRect.left),
			);
			const iy = Math.max(
				0,
				Math.min(headRect.bottom, overlayRect.bottom) -
					Math.max(headRect.top, overlayRect.top),
			);
			const ratio = (ix * iy) / area;
			if (ratio <= 0.06) continue;
			const paintsLater = Boolean(
				heading.compareDocumentPosition(overlay) & Node.DOCUMENT_POSITION_FOLLOWING,
			);
			if (!paintsLater) continue;
			occludedHeadlines.push({
				heading: (heading.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
				tag: heading.tagName.toLowerCase(),
				ratio: Math.round(ratio * 100) / 100,
				overlay:
					overlay.tagName.toLowerCase() +
					'.' +
					(overlay.getAttribute('class') ?? '').split(' ').slice(0, 2).join('.'),
			});
			break;
		}
		if (occludedHeadlines.length >= 6) break;
	}
	const duplicateText = [];
	const seenText = new Map();
	for (const element of document.querySelectorAll('main *')) {
		if (element.closest('[aria-hidden="true"]')) continue;
		if (element.classList.contains('sr-only') || element.closest('.sr-only')) continue;
		const ownText = [...element.childNodes]
			.filter((node) => node.nodeType === 3)
			.map((node) => node.textContent ?? '')
			.join(' ')
			.replace(/\s+/g, ' ')
			.trim();
		if (ownText.length < 20) continue;
		const key = ownText.toLowerCase();
		const entry = seenText.get(key) ?? {
			text: ownText.slice(0, 60),
			count: 0,
			classes: [],
			bands: new Set(),
		};
		entry.count += 1;
		const band = element.closest('.band');
		if (band) {
			entry.bands.add([...document.querySelectorAll('.band')].indexOf(band));
		}
		if (entry.classes.length < 3) {
			entry.classes.push(
				(element.getAttribute('class') ?? '').split(' ').slice(0, 2).join('.'),
			);
		}
		seenText.set(key, entry);
	}
	for (const entry of seenText.values()) {
		if (entry.count > 1) duplicateText.push({...entry, bandCount: entry.bands.size});
	}

	const bands = [...document.querySelectorAll('.band')].map((band) => {
		const redAccents = [...band.querySelectorAll('*')].filter((element) => {
			const style = getComputedStyle(element);
			return (
				isOxblood(parseColor(style.backgroundColor)) || isOxblood(parseColor(style.color))
			);
		}).length;
		return {
			className: (band.getAttribute('class') ?? '').slice(0, 70),
			height: Math.round(band.getBoundingClientRect().height),
			stars: band.querySelectorAll('svg[class*="star"]').length,
			stickers: band.querySelectorAll('.sticker').length,
			stamps: band.querySelectorAll('.stamp').length,
			tapes: band.querySelectorAll('.tape').length,
			cropmarks: band.querySelectorAll('.cropmarks').length,
			prints: [...band.querySelectorAll('img')].filter(
				(image) => !backdropImage(image) && sourceOf(image).includes('/images/print/'),
			).length,
			redAccents,
		};
	});

	const oxbloodElements = [];
	for (const element of document.querySelectorAll('body *')) {
		const style = getComputedStyle(element);
		const background = parseColor(style.backgroundColor);
		const foreground = parseColor(style.color);
		if ((isOxblood(background) && background.a > 0.4) || isOxblood(foreground)) {
			const rect = element.getBoundingClientRect();
			oxbloodElements.push({
				tag: element.tagName.toLowerCase(),
				className: (element.getAttribute('class') ?? '')
					.split(' ')
					.slice(0, 3)
					.join('.')
					.slice(0, 70),
				area: Math.round(rect.width * rect.height),
			});
		}
		if (oxbloodElements.length >= 12) break;
	}
	let oxbloodLargeFills = 0;
	let goldLargeFills = 0;
	for (const element of document.querySelectorAll('body *')) {
		const rect = element.getBoundingClientRect();
		if (rect.width * rect.height < 4000) continue;
		const style = getComputedStyle(element);
		if (isOxblood(parseColor(style.backgroundColor))) oxbloodLargeFills += 1;
		if (isGoldish(parseColor(style.backgroundColor)) || isGoldish(parseColor(style.color))) {
			goldLargeFills += 1;
		}
	}

	return {
		pageHeight: document.documentElement.scrollHeight,
		viewportHeight: window.innerHeight,
		sheets: count('.sheet'),
		stages: count('.stage'),
		bands,
		clippedAtSheetTop,
		clippedByClipPath,
		occludedHeadlines,
		duplicateText,
		totals: {
			bands: bands.length,
			tickers: count('.ticker'),
			tickersAriaHidden: count('.ticker[aria-hidden="true"]'),
			stickers: count('.sticker'),
			stamps: count('.stamp'),
			tapes: count('.tape'),
			cropmarks: count('.cropmarks'),
			cutouts: count('.cutout'),
			cutoutsTaped: count('.cutout--taped'),
			cutoutsTorn: count('.cutout--torn'),
			torn: count('[class*="torn"]'),
			stars: count('svg[class*="star"]'),
			ctaBars: count('.cta-bar'),
			ctaByRegion: {
				header: count('header .cta-bar'),
				main: count('main .cta-bar'),
				footer: count('footer .cta-bar'),
			},
			posterTitles: count('.poster-title'),
			ghostTitles: count('[class*="poster-title--ghost"]'),
			outlineTitles: count('.poster-title--outline'),
			labels: count('.label'),
			typewriter: count('.typewriter'),
			annotations: count('.annotation'),
			tables: count('table, .poster-table'),
			blobWordmarks: count('.blob-wordmark'),
			xerox: count('.xerox'),
			prints: printImages.length,
			printNames: printImages.map((image) => {
				const match = sourceOf(image).match(/\/images\/print\/([^&?]+\.webp)/);
				return match ? match[1] : sourceOf(image);
			}),
			backdropImages: allImages.length - contentImages.length,
			fullColourPrints: fullColourImages.length,
			duotoneImages: duotoneImages.length,
			oxbloodElements,
			oxbloodLargeFills,
			goldLargeFills,
			legacyRedBands: count('.band--red, .band--red-loud'),
		},
	};
};

/**
 * Tap targets (WCAG 2.2 target size): buttons, CTA bars and block-level links
 * measured at the mobile viewport. Inline text links are exempt and not tested.
 */
const TAP_TARGETS_FN = () => {
	const targets = [];
	for (const element of document.querySelectorAll(
		'button, .btn, .cta-bar, header nav a, footer nav a, .mobileLink',
	)) {
		const rect = element.getBoundingClientRect();
		if (rect.width < 1 || rect.height < 1) continue;
		const style = getComputedStyle(element);
		if (style.visibility === 'hidden' || style.display === 'none') continue;
		targets.push({
			tag: element.tagName.toLowerCase(),
			className: (element.getAttribute('class') ?? '')
				.split(' ')
				.slice(0, 2)
				.join(' ')
				.slice(0, 60),
			text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
			width: Math.round(rect.width),
			height: Math.round(rect.height),
		});
	}
	return targets;
};

// ---------------------------------------------------------------------------
// Contrast maths
// ---------------------------------------------------------------------------

function luminance({r, g, b}) {
	const channel = (value) => {
		const normalized = value / 255;
		return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(foreground, background) {
	if (!foreground || !background) return null;
	const first = luminance(foreground);
	const second = luminance(background);
	const lighter = Math.max(first, second);
	const darker = Math.min(first, second);
	return (lighter + 0.05) / (darker + 0.05);
}

function parseCssColor(value) {
	if (!value) return null;
	const match = String(value).match(/rgba?\(([^)]+)\)/);
	if (!match) return null;
	const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
	if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
	return {r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1};
}

function requiredContrast(sample) {
	const isLarge =
		sample.fontSize >= 24 || (sample.fontSize >= 18.66 && Number(sample.fontWeight) >= 700);
	return isLarge ? 3 : 4.5;
}

// ---------------------------------------------------------------------------
// HTTP-level checks
// ---------------------------------------------------------------------------

async function httpChecks(options) {
	const base = options.base.replace(/\/$/, '');
	const checks = {};
	const record = (key, value) => {
		checks[key] = value;
	};

	for (const probe of NOT_FOUND_PROBES) {
		try {
			const response = await fetch(`${base}${probe}`, {redirect: 'manual'});
			record(`probe ${probe}`, {
				status: response.status,
				location: response.headers.get('location'),
			});
		} catch (error) {
			record(`probe ${probe}`, {error: String(error)});
		}
	}

	const localePages = options.locales.flatMap((locale) =>
		options.routes.map((routeName) => {
			const route = ROUTES.find((item) => item.name === routeName);
			return {locale, routeName, path: route.path};
		}),
	);

	const statuses = [];
	for (const {locale, routeName, path} of localePages) {
		const url = `${base}/${locale}${path}`;
		try {
			const response = await fetch(url, {redirect: 'manual'});
			const headers = {};
			for (const header of REQUIRED_HEADERS) headers[header] = response.headers.get(header);
			statuses.push({
				locale,
				route: routeName,
				url,
				status: response.status,
				contentType: response.headers.get('content-type'),
				securityHeaders: headers,
			});
		} catch (error) {
			statuses.push({locale, route: routeName, url, error: String(error)});
		}
	}
	record('pages', statuses);

	const fetchText = async (path) => {
		try {
			const response = await fetch(`${base}${path}`, {redirect: 'manual'});
			return {status: response.status, body: await response.text()};
		} catch (error) {
			return {status: 0, body: '', error: String(error)};
		}
	};

	const sitemap = await fetchText('/sitemap.xml');
	const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
	record('sitemap', {
		status: sitemap.status,
		locCount: locs.length,
		expectedLocCount: options.locales.length * options.routes.length,
		locs,
		hasLanguageAlternates: sitemap.body.includes('xhtml:link'),
	});

	const robots = await fetchText('/robots.txt');
	record('robots', {status: robots.status, body: robots.body.slice(0, 500)});

	const manifest = await fetchText('/manifest.webmanifest');
	record('manifest', {status: manifest.status, body: manifest.body.slice(0, 800)});

	const ogCards = [];
	for (const locale of options.locales) {
		const response = await fetch(`${base}/og/${locale}.png`, {redirect: 'manual'});
		ogCards.push({
			locale,
			status: response.status,
			contentType: response.headers.get('content-type'),
			bytes: Number(response.headers.get('content-length') ?? 0),
		});
	}
	record('ogCards', ogCards);

	const favicon = await fetch(`${base}/favicon.svg`, {redirect: 'manual'});
	record('favicon', {status: favicon.status});

	// Every locale must serve a localized 404 for unknown routes.
	const notFound = [];
	for (const locale of options.locales) {
		const catalogue = readCatalogue(locale);
		const notFoundCopy = lookup(catalogue, 'notFound');
		const response = await fetch(`${base}/${locale}/this-route-does-not-exist`, {
			redirect: 'manual',
		});
		const body = await response.text();
		notFound.push({
			locale,
			status: response.status,
			htmlLang: body.match(/<html[^>]*\slang="([^"]*)"/)?.[1] ?? null,
			title: body.match(/<title>([^<]*)<\/title>/)?.[1] ?? null,
			hasLocalizedHeading: Boolean(notFoundCopy?.title && body.includes(notFoundCopy.title)),
			hasLocalizedCta: Boolean(notFoundCopy?.cta && body.includes(notFoundCopy.cta)),
			hasHeader: body.includes('site-menu'),
			expectedHeading: notFoundCopy?.title ?? null,
		});
	}
	record('notFound', notFound);

	return checks;
}

/**
 * Checks the local WebP files behind the rendered `next/image` URLs over HTTP.
 * This verifies that every photograph the DOM references is actually served,
 * independently of browser lazy-loading and the on-demand image optimizer.
 */
async function verifyImageAssets(options, images) {
	const originals = new Set();
	for (const image of images ?? []) {
		const src = typeof image === 'string' ? image : (image.src ?? '');
		if (src.startsWith('/images/')) {
			originals.add(src);
			continue;
		}
		if (!src.startsWith('/_next/image')) continue;
		try {
			const original = new URL(src, options.base).searchParams.get('url');
			if (original) originals.add(original);
		} catch {
			// unparsable URL, reported through the DOM checks
		}
	}
	const assets = [];
	for (const original of originals) {
		try {
			const response = await fetch(`${options.base.replace(/\/$/, '')}${original}`);
			const buffer = await response.arrayBuffer();
			assets.push({
				path: original,
				status: response.status,
				contentType: response.headers.get('content-type'),
				bytes: buffer.byteLength,
			});
		} catch (error) {
			assets.push({path: original, error: String(error)});
		}
	}
	const missing = assets.filter((asset) => asset.status !== 200 || (asset.bytes ?? 0) < 1024);
	return {checked: assets.length, missing, assets};
}

// ---------------------------------------------------------------------------
// Browser audit
// ---------------------------------------------------------------------------

async function audit(options, client, session) {
	const results = {pages: [], interactions: {}, reducedMotion: null, screenshots: []};
	const outDir = resolve(ROOT, options.out);
	const screensDir = join(outDir, 'screens');
	const domDir = join(outDir, 'dom');
	await mkdir(screensDir, {recursive: true});
	await mkdir(domDir, {recursive: true});

	await client.send('Page.enable', {}, session);
	await client.send('Runtime.enable', {}, session);
	await client.send('Network.enable', {}, session);
	await client.send('Log.enable', {}, session);
	await client.send('Accessibility.enable', {}, session);
	await client.send(
		'Page.addScriptToEvaluateOnNewDocument',
		{source: PERF_OBSERVER_SCRIPT},
		session,
	);

	let consoleMessages = [];
	let pageErrors = [];
	let requests = [];
	let failedResponses = [];
	let failedLoads = [];
	let requestListener = null;
	const resetCollectors = () => {
		consoleMessages = [];
		pageErrors = [];
		requests = [];
		failedResponses = [];
		failedLoads = [];
		if (requestListener) requestListener();
		requestListener = client.on('Network.requestWillBeSent', (params, eventSession) => {
			if (eventSession !== session) return;
			requests.push(params.request?.url ?? '');
		});
	};
	client.on('Network.responseReceived', (params, eventSession) => {
		if (eventSession !== session) return;
		const status = params.response?.status ?? 0;
		if (status >= 400) {
			failedResponses.push({
				url: params.response?.url ?? '',
				status,
				type: params.type ?? '',
			});
		}
	});
	client.on('Network.loadingFailed', (params, eventSession) => {
		if (eventSession !== session) return;
		if (params.canceled) return;
		failedLoads.push({error: params.errorText ?? '', type: params.type ?? ''});
	});

	client.on('Runtime.consoleAPICalled', (params, eventSession) => {
		if (eventSession !== session) return;
		if (params.type !== 'error' && params.type !== 'assert') return;
		consoleMessages.push(
			(params.args ?? [])
				.map((argument) => argument.value ?? argument.description ?? argument.type)
				.join(' ')
				.slice(0, 500),
		);
	});
	client.on('Runtime.exceptionThrown', (params, eventSession) => {
		if (eventSession !== session) return;
		pageErrors.push(
			params.exceptionDetails?.exception?.description ??
				params.exceptionDetails?.text ??
				'unknown exception',
		);
	});
	const logErrors = [];
	client.on('Log.entryAdded', (params, eventSession) => {
		if (eventSession !== session) return;
		if (params.entry?.level === 'error') logErrors.push(params.entry.text ?? '');
	});

	const evaluate = async (expression, {awaitPromise = false} = {}) => {
		const result = await client.send(
			'Runtime.evaluate',
			{expression, awaitPromise, returnByValue: true, userGesture: true},
			session,
		);
		if (result.exceptionDetails) {
			throw new Error(
				result.exceptionDetails.exception?.description ??
					result.exceptionDetails.text ??
					'evaluation failed',
			);
		}
		return result.result?.value;
	};

	const setViewport = async (viewport) => {
		await client.send(
			'Emulation.setDeviceMetricsOverride',
			{
				width: viewport.width,
				height: viewport.height,
				deviceScaleFactor: 1,
				mobile: viewport.width <= 390,
			},
			session,
		);
	};

	let lastUrl = null;
	const navigate = async (url) => {
		resetCollectors();
		const loaded = client.waitFor('Page.loadEventFired', {sessionId: session, timeout: 60_000});
		await client.send('Page.navigate', {url}, session);
		await loaded;
		await sleep(400);
		lastUrl = url;
	};

	/** Waits until React has hydrated the element matching the selector. */
	const waitForHydration = async (selector) => {
		for (let attempt = 0; attempt < 100; attempt += 1) {
			try {
				const hydrated = await evaluate(
					`(() => {
						const element = document.querySelector(${JSON.stringify(selector)});
						if (!element) return false;
						return Object.keys(element).some(
							(key) => key.startsWith('__reactProps$') || key.startsWith('__reactFiber$'),
						);
					})()`,
				);
				if (hydrated) return true;
			} catch {
				// navigation in progress
			}
			await sleep(150);
		}
		return false;
	};

	const measureOverflow = async () =>
		evaluate(`(() => {
			const elements = [...document.querySelectorAll('body *')]
				.filter((element) => {
					const style = getComputedStyle(element);
					if (style.position === 'fixed' || style.position === 'absolute') return false;
					const rect = element.getBoundingClientRect();
					return rect.width > 0 && (rect.right > window.innerWidth + 1 || rect.left < -1);
				})
				.slice(0, 12)
				.map((element) => ({
					tag: element.tagName.toLowerCase(),
					className: (element.getAttribute('class') ?? '').slice(0, 80),
					rect: Math.round(element.getBoundingClientRect().right),
				}));
			return {
				viewport: window.innerWidth,
				docScrollWidth: document.documentElement.scrollWidth,
				docClientWidth: document.documentElement.clientWidth,
				overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
				overflowingElements: elements,
			};
		})()`);

	const captureScreenshot = async (path, {fullPage = false} = {}) => {
		const {data} = await client.send(
			'Page.captureScreenshot',
			{format: 'png', captureBeyondViewport: fullPage},
			session,
		);
		await writeFile(path, Buffer.from(data, 'base64'));
		return path;
	};

	const allPages = options.locales.flatMap((locale) =>
		options.routes.map((routeName) => {
			const route = ROUTES.find((item) => item.name === routeName);
			return {locale, routeName, path: route.path};
		}),
	);

	// Warm the on-demand image optimizer before the measured pass: the first
	// request for each responsive variant compresses a WebP, and a cold cache on
	// 18 pages can starve the renderer. Results are discarded.
	const baseUrl = options.base.replace(/\/$/, '');
	if (options.prewarm) {
		const variants = new Set();
		for (const routeName of options.routes) {
			const route = ROUTES.find((item) => item.name === routeName);
			try {
				await navigate(`${baseUrl}/ru${route.path}`);
				await sleep(300);
				const pageVariants = await evaluate(
					`[...document.images].flatMap((image) => [
						image.getAttribute('src'),
						...(image.getAttribute('srcset') ?? '')
							.split(',')
							.map((part) => part.trim().split(/\\s+/)[0]),
					]).filter((url) => typeof url === 'string' && url.length > 0)`,
				);
				for (const variant of pageVariants) variants.add(variant);
			} catch (error) {
				console.log(`  prewarm ${routeName} failed: ${error}`);
			}
		}
		const list = [...variants].filter(
			(variant) => variant.startsWith('/_next/image') || variant.startsWith('/images/'),
		);
		console.log(`  pre-warming ${list.length} image variants`);
		for (let index = 0; index < list.length; index += 4) {
			await Promise.all(
				list.slice(index, index + 4).map(async (variant) => {
					try {
						await (await fetch(`${baseUrl}${variant}`)).arrayBuffer();
					} catch {
						// warm-up is best effort
					}
				}),
			);
		}
	}

	await setViewport(VIEWPORTS[0]);
	for (const {locale, routeName, path} of allPages) {
		const url = `${options.base.replace(/\/$/, '')}/${locale}${path}`;
		const page = {locale, route: routeName, url};
		try {
			await navigate(url);
			await waitForHydration('main');
			try {
				await evaluate('document.fonts.ready.then(() => true)', true);
			} catch {
				// older engines without the Font Loading API: continue
			}
			try {
				page.imageWarmUp = await evaluate(`(${WARM_IMAGES_FN.toString()})()`, {
					awaitPromise: true,
				});
			} catch (error) {
				page.imageWarmUp = {error: String(error)};
			}
			page.dom = await evaluate(`(${domAuditFn.toString()})()`);
			page.fonts = page.dom.fonts;
			page.design = await evaluate(`(${DESIGN_FN.toString()})()`);
			page.failedResponses = [...failedResponses];
			page.failedLoads = [...failedLoads];
			page.imageAssets = await verifyImageAssets(options, page.dom.images?.srcs ?? []);
			page.consoleErrors = [...consoleMessages];
			page.pageErrors = [...pageErrors];
			page.logErrors = [...logErrors];
			page.requests = {
				total: requests.length,
				external: [
					...new Set(
						requests
							.filter((request) => /^https?:\/\//.test(request))
							.filter((request) => {
								try {
									return new URL(request).origin !== new URL(options.base).origin;
								} catch {
									return false;
								}
							}),
					),
				],
			};
			page.contrast = await evaluate(`(${CONTRAST_FN.toString()})()`);
			page.overflow = {};
			page.heights = {};
			for (const viewport of VIEWPORTS) {
				await setViewport(viewport);
				await sleep(150);
				page.overflow[viewport.label] = await measureOverflow();
				page.heights[viewport.label] = await evaluate(
					'document.documentElement.scrollHeight',
				);
			}
			await setViewport(VIEWPORTS[0]);
			await evaluate(
				`window.scrollTo({top: 0, left: 0, behavior: 'instant'}); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; true`,
			);
			await sleep(180);
			page.scrollYBeforeShots = await evaluate('Math.round(window.scrollY)');
			const desktopShot = join(screensDir, `${locale}-${routeName}-1440x900.png`);
			await captureScreenshot(desktopShot);
			await setViewport(VIEWPORTS[3]);
			await sleep(150);
			const mobileShot = join(screensDir, `${locale}-${routeName}-390x844.png`);
			await captureScreenshot(mobileShot);
			page.screenshots = [desktopShot, mobileShot];

			if (options.fullPage) {
				await setViewport(VIEWPORTS[0]);
				await sleep(200);
				const fullShot = join(screensDir, `${locale}-${routeName}-full.png`);
				await captureScreenshot(fullShot, {fullPage: true});
				page.screenshots.push(fullShot);
			}

			// 200% text enlargement (root font-size double) must not introduce
			// horizontal scrolling at the 390px viewport.
			try {
				await evaluate(`document.documentElement.style.fontSize = '200%'; true`);
				await sleep(250);
				page.textZoom200 = await measureOverflow();
				await evaluate(`document.documentElement.style.fontSize = ''; true`);
				await sleep(100);
			} catch (error) {
				page.textZoom200 = {error: String(error)};
			}
			try {
				page.tapTargets = await evaluate(`(${TAP_TARGETS_FN.toString()})()`);
			} catch (error) {
				page.tapTargets = {error: String(error)};
			}
			results.screenshots.push(...page.screenshots);
			await setViewport(VIEWPORTS[0]);

			// Save the rendered DOM for offline inspection.
			const dom = await evaluate('document.documentElement.outerHTML');
			await writeFile(join(domDir, `${locale}-${routeName}.html`), dom, 'utf8');

			const ax = await client.send('Accessibility.getFullAXTree', {}, session);
			const nodes = (ax.nodes ?? []).filter((node) => !node.ignored);
			const roles = {};
			const unnamedInteractive = [];
			for (const node of nodes) {
				const role = node.role?.value ?? '';
				roles[role] = (roles[role] ?? 0) + 1;
				if (['link', 'button', 'dialog'].includes(role)) {
					const name = (node.name?.value ?? '').trim();
					if (!name) unnamedInteractive.push(role);
				}
			}
			page.accessibilityTree = {
				nodeCount: nodes.length,
				roles,
				unnamedInteractive,
			};
			results.pages.push(page);
			console.log(
				`  audited ${locale}${path || '/'} — title=${JSON.stringify(page.dom.title)} headings=${page.dom.headings.length} overflow390=${page.overflow['390'].overflow}`,
			);
		} catch (error) {
			page.error = String(error);
			results.pages.push(page);
			console.error(`  FAILED ${locale}${path || '/'}: ${error}`);
		}
	}

	// Interaction checks (once per behaviour, on a fresh navigation).
	const interaction = async (key, setup) => {
		try {
			results.interactions[key] = await setup();
			console.log(`  interaction ${key}: recorded`);
		} catch (error) {
			results.interactions[key] = {error: String(error)};
			console.error(`  interaction ${key}: ${error}`);
		}
	};

	const base = options.base.replace(/\/$/, '');
	await interaction('mobileMenu', async () => {
		await setViewport(VIEWPORTS[3]);
		await navigate(`${base}/ru`);
		await waitForHydration('button[aria-controls]');
		const result = await evaluate(`(${MOBILE_MENU_FN.toString()})()`, {awaitPromise: true});
		const reopened = await evaluate(`(${OPEN_MENU_FN.toString()})()`, {awaitPromise: true});
		await sleep(250);
		await captureScreenshot(join(screensDir, 'ru-home-menu-open-390x844.png'));
		await evaluate(
			`document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true})); true`,
		);
		await setViewport(VIEWPORTS[0]);
		return {...result, reopened};
	});

	await interaction('galleryLightbox', async () => {
		await setViewport(VIEWPORTS[0]);
		await navigate(`${base}/ru/gallery`);
		await waitForHydration('button[aria-haspopup="dialog"]');
		const result = await evaluate(`(${LIGHTBOX_FN.toString()})()`, {awaitPromise: true});
		const reopened = await evaluate(`(${OPEN_LIGHTBOX_FN.toString()})()`, {awaitPromise: true});
		await sleep(250);
		await captureScreenshot(join(screensDir, 'ru-gallery-lightbox-1440x900.png'));
		await evaluate(
			`document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true})); true`,
		);
		return {...result, reopened};
	});

	await interaction('languageSwitch', async () => {
		await setViewport(VIEWPORTS[0]);
		await navigate(`${base}/ru/gallery`);
		await waitForHydration('header a[lang="en"]');
		const result = await evaluate(`(${LOCALE_SWITCH_FN.toString()})('en')`, {
			awaitPromise: true,
		});
		return result;
	});

	await interaction('focusVisible', async () => {
		await setViewport(VIEWPORTS[0]);
		await navigate(`${base}/ru`);
		await waitForHydration('main');
		const sequence = [];
		for (let index = 0; index < 16; index += 1) {
			await client.send(
				'Input.dispatchKeyEvent',
				{type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9},
				session,
			);
			await client.send(
				'Input.dispatchKeyEvent',
				{type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9},
				session,
			);
			await sleep(70);
			sequence.push(
				await evaluate(`(() => {
					const element = document.activeElement;
					if (!element || element === document.body) return null;
					const style = getComputedStyle(element);
					const rect = element.getBoundingClientRect();
					return {
						tag: element.tagName.toLowerCase(),
						className: (element.getAttribute('class') ?? '').slice(0, 80),
						text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50),
						outlineStyle: style.outlineStyle,
						outlineWidth: style.outlineWidth,
						boxShadow: style.boxShadow,
						visible:
							rect.width > 0 &&
							rect.height > 0 &&
							rect.bottom > 0 &&
							rect.top < window.innerHeight,
					};
				})()`),
			);
		}
		return {sequence};
	});

	await interaction('scrollShots', async () => {
		const shots = [];
		await setViewport(VIEWPORTS[0]);
		await navigate(`${base}/ru`);
		await waitForHydration('main');
		await evaluate(
			"window.scrollTo({top: document.body.scrollHeight, left: 0, behavior: 'instant'}); true",
		);
		await sleep(800);
		shots.push(await captureScreenshot(join(screensDir, 'ru-home-1440x900-bottom.png')));
		await setViewport(VIEWPORTS[3]);
		await navigate(`${base}/ru`);
		await waitForHydration('main');
		await evaluate(
			"window.scrollTo({top: document.body.scrollHeight, left: 0, behavior: 'instant'}); true",
		);
		await sleep(800);
		shots.push(await captureScreenshot(join(screensDir, 'ru-home-390x844-bottom.png')));
		await evaluate(
			"window.scrollTo({top: Math.round(document.body.scrollHeight * 0.5), left: 0, behavior: 'instant'}); true",
		);
		await sleep(600);
		shots.push(await captureScreenshot(join(screensDir, 'ru-home-390x844-mid.png')));
		await navigate(`${base}/be`);
		await waitForHydration('main');
		await evaluate(
			"window.scrollTo({top: document.body.scrollHeight, left: 0, behavior: 'instant'}); true",
		);
		await sleep(800);
		shots.push(await captureScreenshot(join(screensDir, 'be-home-390x844-bottom.png')));
		await setViewport(VIEWPORTS[0]);

		const captureSection = async (url, expression, fileName) => {
			await navigate(url);
			await waitForHydration('main');
			await evaluate(expression);
			await sleep(700);
			shots.push(await captureScreenshot(join(screensDir, fileName)));
		};
		await captureSection(
			`${base}/ru`,
			`document.querySelector('.paper-block')?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'ru-home-manifesto-1440x900.png',
		);
		await captureSection(
			`${base}/ru`,
			`document.querySelectorAll('.band--red')[0]?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'ru-home-booking-1440x900.png',
		);
		await captureSection(
			`${base}/ru/gallery`,
			`[...document.querySelectorAll('.smallprint')].pop()?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'ru-gallery-cta-1440x900.png',
		);
		await captureSection(
			`${base}/ru/visit`,
			`[...document.querySelectorAll('.poster-title--xl')].pop()?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'ru-visit-cta-1440x900.png',
		);
		await captureSection(
			`${base}/be/visit`,
			`[...document.querySelectorAll('.poster-title--xl')].pop()?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'be-visit-cta-1440x900.png',
		);
		await captureSection(
			`${base}/be/play`,
			`document.querySelector('.poster-title--sm')?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'be-play-rules-1440x900.png',
		);
		await setViewport(VIEWPORTS[3]);
		await captureSection(
			`${base}/be/visit`,
			`[...document.querySelectorAll('.poster-title--xl')].pop()?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'be-visit-cta-390x844.png',
		);
		await captureSection(
			`${base}/be/play`,
			`document.querySelector('.poster-title--sm')?.scrollIntoView({block: 'center', behavior: 'instant'}); true`,
			'be-play-rules-390x844.png',
		);
		await setViewport(VIEWPORTS[0]);
		return {shots};
	});

	await interaction('reducedMotion', async () => {
		await client.send(
			'Emulation.setEmulatedMedia',
			{features: [{name: 'prefers-reduced-motion', value: 'reduce'}]},
			session,
		);
		await navigate(`${base}/ru`);
		await waitForHydration('main');
		const result = await evaluate(`(${REDUCED_MOTION_FN.toString()})()`);
		await client.send('Emulation.setEmulatedMedia', {features: []}, session);
		return result;
	});

	results.consoleErrors = consoleMessages;
	results.pageErrors = pageErrors;
	results.logErrors = logErrors;
	results.finalUrl = lastUrl;
	return results;
}

// ---------------------------------------------------------------------------
// Assertions and summary
// ---------------------------------------------------------------------------

function computeContrast(contrastSamples) {
	return (contrastSamples ?? []).map((sample) => {
		const opacity = sample.opacity ?? 1;
		const foreground =
			opacity < 1 && sample.foreground
				? {
						r: sample.foreground.r * opacity + sample.background.r * (1 - opacity),
						g: sample.foreground.g * opacity + sample.background.g * (1 - opacity),
						b: sample.foreground.b * opacity + sample.background.b * (1 - opacity),
						a: 1,
					}
				: sample.foreground;
		const ratio = contrastRatio(foreground, sample.background);
		const required = requiredContrast(sample);
		return {
			...sample,
			ratio: ratio === null ? null : Math.round(ratio * 100) / 100,
			required,
			pass: sample.backgroundFromImage ? null : ratio !== null && ratio >= required,
		};
	});
}

function analyse(options, http, browser) {
	const site = options.site.replace(/\/$/, '');
	const findings = [];
	const add = (severity, area, detail, evidence) =>
		findings.push({severity, area, detail, evidence});

	if (http.sitemap?.locCount !== http.sitemap?.expectedLocCount) {
		add(
			'major',
			'seo',
			`sitemap lists ${http.sitemap?.locCount} URLs, expected ${http.sitemap?.expectedLocCount}`,
			'sitemap',
		);
	}
	if (http.sitemap?.hasLanguageAlternates !== true) {
		add('minor', 'seo', 'sitemap has no hreflang alternates', 'sitemap');
	}
	for (const entry of http.notFound ?? []) {
		if (entry.status !== 404) {
			add(
				'major',
				'routing',
				`/${entry.locale}/unknown returns HTTP ${entry.status}`,
				'http',
			);
			continue;
		}
		if (entry.htmlLang !== entry.locale) {
			add(
				'major',
				'i18n',
				`/${entry.locale}/unknown 404 page has no localized <html lang> (${entry.htmlLang})`,
				'http',
			);
		}
		if (!entry.hasLocalizedHeading || !entry.hasLocalizedCta) {
			add(
				'major',
				'i18n',
				`/${entry.locale}/unknown serves the default English 404 instead of the localized not-found page (title: ${JSON.stringify(entry.title)})`,
				'http',
			);
		}
	}
	for (const card of http.ogCards ?? []) {
		if (card.status !== 200)
			add('major', 'seo', `og/${card.locale}.png returns ${card.status}`, 'http');
	}
	const rootProbe = http['probe /'];
	if (
		!rootProbe ||
		![307, 308].includes(rootProbe.status) ||
		!String(rootProbe.location ?? '').endsWith('/ru')
	) {
		add(
			'major',
			'routing',
			`/ should redirect to /ru, got ${JSON.stringify(rootProbe)}`,
			'http',
		);
	}
	if (http.robots?.status !== 200 || !http.robots.body.includes('Sitemap:')) {
		add('major', 'seo', `robots.txt is missing or does not reference the sitemap`, 'http');
	}
	if (http.robots?.body.includes('Disallow: /')) {
		add('major', 'seo', 'robots.txt disallows crawling', 'http');
	}
	if (http.manifest?.status !== 200) {
		add('minor', 'seo', `manifest.webmanifest returns ${http.manifest?.status}`, 'http');
	} else {
		try {
			const manifest = JSON.parse(http.manifest.body);
			if (manifest.start_url !== '/ru') {
				add(
					'minor',
					'seo',
					`manifest start_url is ${manifest.start_url}, expected /ru`,
					'http',
				);
			}
		} catch {
			add('minor', 'seo', 'manifest.webmanifest is not valid JSON', 'http');
		}
	}
	if (http.favicon?.status !== 200)
		add('minor', 'assets', `favicon.svg returns ${http.favicon?.status}`, 'http');
	for (const page of http.pages ?? []) {
		if (page.status !== 200) {
			add('blocker', 'routing', `${page.url} returns HTTP ${page.status}`, page.url);
			continue;
		}
		for (const [header, value] of Object.entries(page.securityHeaders ?? {})) {
			if (!value) add('minor', 'security', `${page.url} is missing ${header}`, page.url);
		}
	}

	const pages = browser.pages ?? [];
	for (const page of pages) {
		const label = `${page.locale}${page.route === 'home' ? '' : `/${page.route}`}`;
		const routePath = ROUTES.find((route) => route.name === page.route).path;
		const catalogue = readCatalogue(page.locale);
		const namespace = PAGE_NAMESPACES[page.route];
		const expectedTitle = lookup(catalogue, `${namespace}.title`);
		const expectedDescription = lookup(catalogue, `${namespace}.description`);
		const siteName = lookup(catalogue, 'meta.siteName');
		if (page.error) {
			add('blocker', 'browser', `${label} failed to load: ${page.error}`, label);
			continue;
		}
		const {dom} = page;
		if (dom.lang !== page.locale)
			add('blocker', 'i18n', `${label}: <html lang> is ${dom.lang}`, label);
		const h1s = dom.headings.filter((heading) => heading.level === 1);
		if (h1s.length !== 1) {
			add('major', 'a11y', `${label}: ${h1s.length} <h1> elements`, label);
		} else if (!h1s[0].text) {
			add('major', 'a11y', `${label}: empty <h1>`, label);
		}
		if (!dom.title || dom.title.trim().length === 0) {
			add('blocker', 'seo', `${label}: empty <title>`, label);
		} else {
			const acceptedTitles = [expectedTitle, `${expectedTitle} — ${siteName}`];
			if (!acceptedTitles.includes(dom.title)) {
				add(
					'major',
					'seo',
					`${label}: <title> ${JSON.stringify(dom.title)} does not match the catalogue title ${JSON.stringify(expectedTitle)}`,
					label,
				);
			}
		}
		if (dom.description !== expectedDescription) {
			add(
				'major',
				'seo',
				`${label}: meta description ${JSON.stringify(dom.description)} does not match the catalogue`,
				label,
			);
		}
		const expectedCanonical = `${site}/${page.locale}${routePath}`;
		if (dom.canonical !== expectedCanonical) {
			add(
				'major',
				'seo',
				`${label}: canonical ${JSON.stringify(dom.canonical)} != ${expectedCanonical}`,
				label,
			);
		}
		const hreflang = Object.fromEntries(dom.hreflang.map((item) => [item.lang, item.href]));
		for (const locale of options.locales) {
			const expected = `${site}/${locale}${routePath}`;
			if (hreflang[locale] !== expected) {
				add(
					'major',
					'seo',
					`${label}: hreflang ${locale} ${JSON.stringify(hreflang[locale])} != ${expected}`,
					label,
				);
			}
		}
		const expectedOgImage = `${site}/og/${page.locale}.png`;
		if (dom.og.image !== expectedOgImage) {
			add(
				'major',
				'seo',
				`${label}: og:image ${JSON.stringify(dom.og.image)} != ${expectedOgImage}`,
				label,
			);
		}
		if (dom.og.url !== expectedCanonical) {
			add(
				'major',
				'seo',
				`${label}: og:url ${JSON.stringify(dom.og.url)} != ${expectedCanonical}`,
				label,
			);
		}
		if (dom.og.title !== expectedTitle) {
			add(
				'major',
				'seo',
				`${label}: og:title ${JSON.stringify(dom.og.title)} != ${JSON.stringify(expectedTitle)}`,
				label,
			);
		}
		if (dom.twitter.card !== 'summary_large_image') {
			add('minor', 'seo', `${label}: twitter:card is ${dom.twitter.card}`, label);
		}
		if (dom.images.missingAlt > 0) {
			add(
				'major',
				'a11y',
				`${label}: ${dom.images.missingAlt} images without alt attribute`,
				label,
			);
		}
		if (dom.images.broken.length > 0) {
			add(
				'blocker',
				'assets',
				`${label}: ${dom.images.broken.length} broken images (${dom.images.broken
					.map((image) => image.src)
					.slice(0, 3)
					.join(', ')})`,
				label,
			);
		}
		if (dom.images.external.length > 0) {
			add(
				'major',
				'privacy',
				`${label}: external images ${dom.images.external.length}`,
				label,
			);
		}
		if (page.imageAssets?.missing?.length > 0) {
			add(
				'blocker',
				'assets',
				`${label}: ${page.imageAssets.missing.length} referenced image files are not served (${page.imageAssets.missing
					.map((asset) => asset.path ?? asset.error)
					.slice(0, 3)
					.join(', ')})`,
				label,
			);
		} else if (page.imageAssets && page.imageAssets.checked === 0 && dom.images.total > 0) {
			add('major', 'assets', `${label}: could not verify any referenced image file`, label);
		}
		if (dom.links.tel.length === 0) add('major', 'booking', `${label}: no tel: links`, label);
		for (const link of dom.links.blankTargets) {
			if (!(link.rel ?? '').includes('noreferrer')) {
				add(
					'major',
					'security',
					`${label}: target=_blank without rel=noreferrer: ${link.href}`,
					label,
				);
			}
		}
		for (const link of dom.links.external) {
			try {
				if (!ALLOWED_EXTERNAL_HOSTS.has(new URL(link.href).host)) {
					add(
						'major',
						'privacy',
						`${label}: unexpected external link ${link.href}`,
						label,
					);
				}
			} catch {
				add('minor', 'privacy', `${label}: unparsable link ${link.href}`, label);
			}
		}
		const axRoles = page.accessibilityTree?.roles ?? {};
		if ((axRoles.main ?? 0) !== 1) {
			add('major', 'a11y', `${label}: ${axRoles.main ?? 0} main landmarks`, label);
		}
		if ((axRoles.banner ?? 0) !== 1) {
			add('major', 'a11y', `${label}: ${axRoles.banner ?? 0} banner landmarks`, label);
		}
		if ((axRoles.contentinfo ?? 0) !== 1) {
			add(
				'major',
				'a11y',
				`${label}: ${axRoles.contentinfo ?? 0} contentinfo landmarks`,
				label,
			);
		}
		if ((axRoles.navigation ?? 0) < 2) {
			add(
				'major',
				'a11y',
				`${label}: only ${axRoles.navigation ?? 0} navigation landmarks`,
				label,
			);
		}
		if (!dom.skipLinkHref || dom.skipLinkHref !== '#main') {
			add(
				'major',
				'a11y',
				`${label}: skip link missing or targets ${dom.skipLinkHref}`,
				label,
			);
		}
		const headingLevels = dom.headings.map((heading) => heading.level);
		for (let index = 1; index < headingLevels.length; index += 1) {
			if (headingLevels[index] - headingLevels[index - 1] > 1) {
				add(
					'minor',
					'a11y',
					`${label}: heading jumps from h${headingLevels[index - 1]} to h${headingLevels[index]}`,
					label,
				);
				break;
			}
		}
		const jsonLd = dom.jsonLd?.[0];
		if (!jsonLd || jsonLd['@type'] !== 'BarOrPub') {
			add('major', 'seo', `${label}: JSON-LD BarOrPub missing or unparsable`, label);
		} else {
			if (
				!String(jsonLd.telephone ?? '')
					.replace(/\D/g, '')
					.endsWith('375339924444')
			) {
				add('major', 'seo', `${label}: JSON-LD telephone is ${jsonLd.telephone}`, label);
			}
			if (!jsonLd.geo || typeof jsonLd.geo.latitude !== 'number') {
				add('major', 'seo', `${label}: JSON-LD geo coordinates missing`, label);
			}
			const openingHours = jsonLd.openingHoursSpecification ?? [];
			if (openingHours.length !== EXPECTED_OPENING_HOURS) {
				add(
					'major',
					'seo',
					`${label}: JSON-LD openingHoursSpecification has ${openingHours.length} entries, expected ${EXPECTED_OPENING_HOURS} open days`,
					label,
				);
			}
			for (const entry of openingHours) {
				if (
					!/^\d{2}:\d{2}$/.test(entry.opens ?? '') ||
					!/^\d{2}:\d{2}$/.test(entry.closes ?? '')
				) {
					add(
						'minor',
						'seo',
						`${label}: JSON-LD openingHours has malformed times`,
						label,
					);
				}
			}
		}
		for (const error of page.pageErrors) {
			add(
				'blocker',
				'runtime',
				`${label}: uncaught page error: ${String(error).slice(0, 200)}`,
				label,
			);
		}
		for (const error of page.consoleErrors) {
			add(
				'major',
				'runtime',
				`${label}: console error: ${String(error).slice(0, 200)}`,
				label,
			);
		}
		if (page.textZoom200?.overflow > 1) {
			add(
				'minor',
				'a11y',
				`${label}: horizontal overflow ${page.textZoom200.overflow}px at 200% text zoom (390px viewport)`,
				label,
			);
		}
		if (page.dom.perf?.cls > 0.1) {
			add('minor', 'performance', `${label}: CLS ${page.dom.perf.cls} > 0.1`, label);
		}
		if (page.requests.external.length > 0) {
			add(
				'major',
				'privacy',
				`${label}: external network requests: ${page.requests.external.join(', ')}`,
				label,
			);
		}
		for (const viewport of Object.values(page.overflow ?? {})) {
			if (viewport.overflow > 1) {
				add(
					'major',
					'layout',
					`${label}: horizontal overflow ${viewport.overflow}px at ${viewport.viewport}px`,
					label,
				);
			}
		}
		const contrast = computeContrast(page.contrast);
		page.contrast = contrast;
		const measurableContrast = contrast.filter(
			(sample) => sample.ratio !== null && !sample.backgroundFromImage,
		);
		const contrastFailures = measurableContrast.filter((sample) => sample.pass === false);
		page.contrastStats = {
			total: contrast.length,
			measurable: measurableContrast.length,
			unmeasurable: contrast.filter((sample) => sample.backgroundFromImage).length,
			failures: contrastFailures.length,
			minRatio: measurableContrast.length
				? Math.min(...measurableContrast.map((sample) => sample.ratio))
				: null,
		};
		if (contrastFailures.length > 0) {
			const groups = new Map();
			for (const sample of contrastFailures) {
				const key = String(sample.className || sample.tag);
				const group = groups.get(key) ?? {worst: sample, count: 0};
				group.count += 1;
				if (sample.ratio < group.worst.ratio) group.worst = sample;
				groups.set(key, group);
			}
			add(
				'major',
				'a11y-contrast',
				`${label}: ${contrastFailures.length} text elements below WCAG AA (worst ${Math.min(
					...contrastFailures.map((sample) => sample.ratio),
				).toFixed(2)}:1)`,
				label,
			);
			for (const group of [...groups.values()].slice(0, 5)) {
				add(
					'minor',
					'a11y-contrast',
					`${label}: "${group.worst.text}" (${group.worst.tag}.${group.worst.className || '—'}) ${group.worst.ratio}:1 < ${group.worst.required}:1 × ${group.count}`,
					label,
				);
			}
		}
		for (const check of dom.fonts?.checks ?? []) {
			if (!check.ok) {
				add(
					'major',
					'typography',
					`${label}: webfont "${check.family}" is not loaded`,
					label,
				);
			}
		}
		const design = page.design ?? {};
		const totals = design.totals ?? {};
		const bandList = design.bands ?? [];
		const routeName = page.route;
		const baselineHeight = V2_BASELINE.heights[routeName];
		const reduction = baselineHeight
			? (baselineHeight - design.pageHeight) / baselineHeight
			: null;
		if (design.sheets !== 1) {
			add(
				'major',
				'design',
				`${label}: ${design.sheets} .sheet elements (expected exactly 1)`,
				label,
			);
		}
		if (design.stages !== 1) {
			add(
				'major',
				'design',
				`${label}: ${design.stages} .stage backdrops (expected exactly 1)`,
				label,
			);
		}
		if ((totals.blobWordmarks ?? 0) < 1) {
			add('major', 'design', `${label}: blob MELL wordmark missing`, label);
		}
		if (bandList.length < 2) {
			add('major', 'design', `${label}: only ${bandList.length} print bands`, label);
		}
		// v3 monochrome contract — retired colouring must be gone.
		if ((totals.legacyRedBands ?? 0) > 0) {
			add(
				'major',
				'design',
				`${label}: ${totals.legacyRedBands} legacy red band(s) in the DOM — v3 forbids red bands`,
				label,
			);
		}
		if ((totals.goldLargeFills ?? 0) > 0) {
			add(
				'major',
				'design',
				`${label}: ${totals.goldLargeFills} large gold/amber fill(s) — v3 is monochrome`,
				label,
			);
		}
		if ((totals.ghostTitles ?? 0) > 0) {
			add(
				'major',
				'design',
				`${label}: ${totals.ghostTitles} ghost title variant(s) — retired in v3`,
				label,
			);
		}
		if ((totals.outlineTitles ?? 0) > V3_BUDGETS.page.maxOutlineTitles) {
			add(
				'minor',
				'design',
				`${label}: ${totals.outlineTitles} outlined lines (v3 allows 1 per page)`,
				label,
			);
		}
		if ((totals.oxbloodElements ?? []).length > V3_BUDGETS.page.maxOxbloodElements) {
			add(
				'minor',
				'design',
				`${label}: ${totals.oxbloodElements.length} oxblood element(s) — v3 allows one accent per page (${totals.oxbloodElements
					.slice(0, 3)
					.map((element) => `${element.tag}.${element.className}`)
					.join(', ')})`,
				label,
			);
		}
		if ((totals.oxbloodLargeFills ?? 0) > 1) {
			add(
				'minor',
				'design',
				`${label}: ${totals.oxbloodLargeFills} large oxblood fills (one accent element max)`,
				label,
			);
		}
		// v3 reduction budgets.
		const maxBands = routeName === 'home' ? V3_BUDGETS.home.maxBands : V3_BUDGETS.page.maxBands;
		if (bandList.length > maxBands) {
			add(
				'minor',
				'design',
				`${label}: ${bandList.length} bands exceed the v3 budget of ${maxBands}`,
				label,
			);
		}
		if (routeName === 'home') {
			if (
				design.pageHeight < V3_BUDGETS.home.minHeight ||
				design.pageHeight > V3_BUDGETS.home.maxHeight
			) {
				add(
					'minor',
					'design',
					`${label}: height ${design.pageHeight}px is outside the v3 target ${V3_BUDGETS.home.minHeight}–${V3_BUDGETS.home.maxHeight}px (v2 ${baselineHeight}px)`,
					label,
				);
			}
			if (reduction !== null && reduction < V3_BUDGETS.home.minReduction) {
				add(
					'minor',
					'design',
					`${label}: height reduction ${(reduction * 100).toFixed(1)}% is below the 30% minimum vs v2`,
					label,
				);
			}
			if ((totals.tickers ?? 0) > V3_BUDGETS.home.maxTickers) {
				add(
					'major',
					'design',
					`${label}: ${totals.tickers} tickers — v3 allows at most one thin strip`,
					label,
				);
			}
			if ((totals.stickers ?? 0) > V3_BUDGETS.home.maxStickers) {
				add(
					'minor',
					'design',
					`${label}: ${totals.stickers} sticker labels exceed the home budget of ${V3_BUDGETS.home.maxStickers}`,
					label,
				);
			}
			const contentCtaBars = totals.ctaByRegion?.main ?? 0;
			if (contentCtaBars > V3_BUDGETS.home.maxCtaBars) {
				add(
					'minor',
					'design',
					`${label}: ${contentCtaBars} content CTA bars exceed the home budget of ${V3_BUDGETS.home.maxCtaBars}`,
					label,
				);
			} else if ((totals.ctaBars ?? 0) > V3_BUDGETS.home.maxCtaBars) {
				add(
					'nit',
					'design',
					`${label}: ${totals.ctaBars} total CTA bars (${contentCtaBars} in content + ${totals.ctaByRegion?.header ?? 0} shell header) — the content budget of ${V3_BUDGETS.home.maxCtaBars} is met; the extra is the shell nav CTA`,
					label,
				);
			}
			if ((totals.prints ?? 0) > V3_BUDGETS.home.maxPrints) {
				add(
					'minor',
					'design',
					`${label}: ${totals.prints} mono prints exceed the home budget of ${V3_BUDGETS.home.maxPrints}`,
					label,
				);
			}
		} else if (baselineHeight && design.pageHeight > baselineHeight * 0.97) {
			add(
				'minor',
				'design',
				`${label}: height ${design.pageHeight}px is not reduced against the v2 baseline ${baselineHeight}px`,
				label,
			);
		}
		for (const [index, band] of bandList.entries()) {
			const overBudget = [];
			if (band.stars > V3_BUDGETS.band.maxStars) overBudget.push(`${band.stars} stars`);
			if (band.stickers > V3_BUDGETS.band.maxStickerLabels)
				overBudget.push(`${band.stickers} stickers`);
			if (band.stamps > V3_BUDGETS.band.maxStamps) overBudget.push(`${band.stamps} stamps`);
			if (band.tapes > V3_BUDGETS.band.maxTapes) overBudget.push(`${band.tapes} tapes`);
			if (band.cropmarks > V3_BUDGETS.band.maxCropmarks)
				overBudget.push(`${band.cropmarks} cropmarks`);
			if (band.redAccents > 1) overBudget.push(`${band.redAccents} oxblood accents`);
			if (overBudget.length > 0) {
				add(
					'minor',
					'design',
					`${label}: band ${index + 1} over the v3 ornament budget — ${overBudget.join(', ')}`,
					label,
				);
			}
		}
		// Print-collage presence and colour discipline.
		if ((totals.cutouts ?? 0) === 0 && (totals.torn ?? 0) === 0) {
			add('minor', 'design', `${label}: no cut-out/torn print or paper strip`, label);
		}
		if ((totals.fullColourPrints ?? 0) > 1) {
			add(
				'minor',
				'design',
				`${label}: ${totals.fullColourPrints} full-colour prints (v3 keeps colour rare)`,
				label,
			);
		} else if ((totals.fullColourPrints ?? 0) > 0 && routeName !== 'menu') {
			add('minor', 'design', `${label}: full-colour print outside the food page`, label);
		}
		// Content clipping, occlusion and duplication are release blockers.
		for (const item of (design.clippedAtSheetTop ?? []).slice(0, 3)) {
			add(
				'major',
				'layout',
				`${label}: content clipped at the sheet top (${item.tag}.${item.className}, ${item.overhang}px above the sheet)`,
				label,
			);
		}
		for (const item of (design.clippedByClipPath ?? []).slice(0, 2)) {
			add(
				'major',
				'layout',
				`${label}: text clipped by a torn/cut-path container (${item.tag}.${item.className} inside ${item.container})`,
				label,
			);
		}
		for (const item of (design.occludedHeadlines ?? []).slice(0, 3)) {
			add(
				'major',
				'layout',
				`${label}: giant headline occluded by a print (${Math.round(item.ratio * 100)}% of "${item.heading}" under ${item.overlay})`,
				label,
			);
		}
		for (const item of (design.duplicateText ?? []).slice(0, 4)) {
			if ((item.bandCount ?? 0) > 1) {
				add(
					'major',
					'content',
					`${label}: duplicate visible copy across bands "${item.text}" ×${item.count} (${item.classes.join(', ')})`,
					label,
				);
			} else {
				add(
					'nit',
					'content',
					`${label}: copy repeated inside one band "${item.text}" ×${item.count} (${item.classes.join(', ')}) — check whether the poster layering is intentional`,
					label,
				);
			}
		}
		const badResponses = page.failedResponses ?? [];
		if (badResponses.length > 0) {
			add(
				'blocker',
				'assets',
				`${label}: ${badResponses.length} failed network response(s): ${badResponses
					.slice(0, 4)
					.map((response) => `${response.status} ${response.url}`)
					.join(' | ')}`,
				label,
			);
		}
		if ((page.failedLoads ?? []).length > 0) {
			add(
				'major',
				'assets',
				`${label}: ${page.failedLoads.length} failed network load(s): ${page.failedLoads
					.slice(0, 3)
					.map((failure) => failure.error)
					.join(', ')}`,
				label,
			);
		}
		const targets = Array.isArray(page.tapTargets) ? page.tapTargets : [];
		const smallTargets = targets.filter((target) => target.height < 24 || target.width < 24);
		page.tapTargetSummary = {total: targets.length, small: smallTargets.length};
		if (smallTargets.length > 0) {
			add(
				'minor',
				'a11y',
				`${label}: ${smallTargets.length}/${targets.length} tap targets below 24px (e.g. ${smallTargets
					.slice(0, 3)
					.map((target) => `${target.text}:${target.width}×${target.height}`)
					.join(', ')})`,
				label,
			);
		}
		for (const unnamed of page.accessibilityTree?.unnamedInteractive ?? []) {
			add('major', 'a11y', `${label}: ${unnamed} without an accessible name`, label);
		}
	}
	const interactions = browser.interactions ?? {};
	if (interactions.mobileMenu?.error) {
		add(
			'major',
			'a11y',
			`mobile menu audit failed: ${interactions.mobileMenu.error}`,
			'interaction',
		);
	} else if (interactions.mobileMenu) {
		const menu = interactions.mobileMenu;
		if (!menu.closedState?.inert)
			add('major', 'a11y', 'mobile menu panel is not inert when closed', 'interaction');
		if (menu.closedState?.ariaHidden !== 'true')
			add('major', 'a11y', 'mobile menu panel is not aria-hidden when closed', 'interaction');
		if (!menu.openState?.focusInsidePanel)
			add('major', 'a11y', 'mobile menu does not move focus into the panel', 'interaction');
		if (menu.openState?.bodyOverflow !== 'hidden')
			add('minor', 'a11y', 'mobile menu does not lock body scroll', 'interaction');
		if (!menu.afterEscape?.focusOnToggle)
			add('major', 'a11y', 'Escape does not return focus to the menu toggle', 'interaction');
	}
	if (interactions.galleryLightbox?.error) {
		add(
			'major',
			'a11y',
			`gallery lightbox audit failed: ${interactions.galleryLightbox.error}`,
			'interaction',
		);
	} else if (interactions.galleryLightbox) {
		const lightbox = interactions.galleryLightbox;
		if (!lightbox.openedState?.exists)
			add('blocker', 'a11y', 'gallery lightbox does not open', 'interaction');
		if (lightbox.openedState?.modal !== 'true')
			add('major', 'a11y', 'lightbox lacks aria-modal', 'interaction');
		if (!lightbox.openedState?.captionText)
			add('major', 'a11y', 'lightbox has no accessible caption', 'interaction');
		if (!lightbox.openedState?.focusInside)
			add('major', 'a11y', 'lightbox does not move focus inside the dialog', 'interaction');
		if (lightbox.afterArrow?.counter === lightbox.openedState?.counter)
			add('major', 'a11y', 'lightbox ArrowRight does not advance the photo', 'interaction');
		if (lightbox.closedState?.exists)
			add('major', 'a11y', 'lightbox does not close on Escape', 'interaction');
		if (!lightbox.closedState?.focusReturned)
			add('major', 'a11y', 'lightbox does not return focus to the trigger', 'interaction');
		const captionColour = parseCssColor(lightbox.openedState?.captionColor);
		const dialogBackground = parseCssColor(lightbox.openedState?.dialogBackground);
		const captionRatio =
			captionColour && dialogBackground
				? contrastRatio(captionColour, dialogBackground)
				: null;
		if (lightbox.openedState) {
			lightbox.openedState.captionRatio =
				captionRatio === null ? null : Math.round(captionRatio * 100) / 100;
			const captionRequired = (lightbox.openedState.captionFontSize ?? 16) >= 24 ? 3 : 4.5;
			if (captionRatio !== null && captionRatio < captionRequired) {
				add(
					'major',
					'a11y-contrast',
					`lightbox caption contrast ${lightbox.openedState.captionRatio}:1 < ${captionRequired}:1 (${lightbox.openedState.captionColor} on ${lightbox.openedState.dialogBackground})`,
					'interaction',
				);
			}
		}
	}
	if (interactions.languageSwitch?.error) {
		add(
			'major',
			'i18n',
			`language switch failed: ${interactions.languageSwitch.error}`,
			'interaction',
		);
	} else if (interactions.languageSwitch) {
		const {before, after} = interactions.languageSwitch;
		const expected = before.replace(/^\/ru/, '/en');
		if (after !== expected) {
			add(
				'major',
				'i18n',
				`language switch ${before} → ${after}, expected ${expected}`,
				'interaction',
			);
		}
	}
	const focus = interactions.focusVisible;
	if (focus?.error) {
		add('major', 'a11y', `focus audit failed: ${focus.error}`, 'interaction');
	} else if (focus?.sequence) {
		const first = focus.sequence[0];
		if (!first || !String(first.className).includes('skip-link')) {
			add(
				'major',
				'a11y',
				`first Tab target is not the skip link (${first ? `${first.tag}.${first.className}` : 'none'})`,
				'interaction',
			);
		} else if (!first.visible) {
			add('major', 'a11y', 'skip link is not visible when focused', 'interaction');
		}
		const withoutIndicator = focus.sequence.filter(
			(item) =>
				item &&
				!(
					(item.outlineStyle !== 'none' && item.outlineWidth !== '0px') ||
					(item.boxShadow && item.boxShadow !== 'none')
				),
		);
		if (withoutIndicator.length > 0) {
			add(
				'major',
				'a11y',
				`${withoutIndicator.length} focused elements have no visible focus indicator (e.g. ${withoutIndicator
					.slice(0, 3)
					.map((item) => `${item.tag}.${item.className}`)
					.join(', ')})`,
				'interaction',
			);
		}
	}
	const reduced = interactions.reducedMotion;
	if (reduced) {
		for (const key of ['tickerAnimation', 'marqueeAnimation']) {
			if (reduced[key] && reduced[key] !== 'none') {
				add(
					'major',
					'a11y',
					`${key} still animates under prefers-reduced-motion: ${reduced[key]}`,
					'interaction',
				);
			}
		}
		const running = reduced.runningAnimations ?? [];
		if (running.length > 0) {
			add(
				'minor',
				'a11y',
				`${running.length} animations still running under prefers-reduced-motion (e.g. ${running
					.slice(0, 3)
					.map((animation) => animation.className || animation.tag)
					.join(', ')})`,
				'interaction',
			);
		}
	}
	return {findings, interactions};
}

function printSummary(result) {
	console.log('\n=== QA summary ===');
	const pages = result.browser.pages ?? [];
	console.log(`pages audited: ${pages.length}`);
	const failed = pages.filter((page) => page.error);
	console.log(`pages failed to load: ${failed.length}`);
	const contrast = pages.flatMap((page) =>
		(page.contrast ?? []).map((sample) => ({...sample, page: `${page.locale}/${page.route}`})),
	);
	const measured = contrast.filter(
		(sample) => sample.ratio !== null && !sample.backgroundFromImage,
	);
	const failing = measured.filter((sample) => sample.pass === false);
	console.log(
		`contrast samples: ${contrast.length} (measurable ${measured.length}, min ${measured.length ? Math.min(...measured.map((sample) => sample.ratio)).toFixed(2) : '—'}:1, unmeasurable-over-photo ${contrast.length - measured.length}), below threshold: ${failing.length}`,
	);
	for (const sample of failing.slice(0, 12)) {
		console.log(
			`  contrast ${sample.page} "${sample.text}" (${sample.className}): ${sample.ratio.toFixed(2)} < ${sample.required}`,
		);
	}
	const unloadedFonts = pages.flatMap((page) =>
		(page.dom?.fonts?.checks ?? [])
			.filter((check) => !check.ok)
			.map((check) => `${page.locale}/${page.route}:${check.family}`),
	);
	console.log(`unloaded webfonts: ${unloadedFonts.length ? unloadedFonts.join(', ') : 'none'}`);
	const tapTotals = pages.reduce(
		(accumulator, page) => ({
			total: accumulator.total + (page.tapTargetSummary?.total ?? 0),
			small: accumulator.small + (page.tapTargetSummary?.small ?? 0),
		}),
		{total: 0, small: 0},
	);
	console.log(`tap targets: ${tapTotals.total}, below 24px: ${tapTotals.small}`);
	const focus = result.interactions?.focusVisible;
	console.log(
		`first Tab target: ${focus?.sequence?.[0] ? `${focus.sequence[0].tag}.${focus.sequence[0].className}` : 'not recorded'}`,
	);
	console.log('\n=== v3 reduction metrics (vs the v2 release baseline) ===');
	const routeLabel = (page) => `${page.locale}${page.route === 'home' ? '' : `/${page.route}`}`;
	for (const page of pages) {
		const {design} = page;
		if (!design) continue;
		const totals = design.totals ?? {};
		const baselineHeight = V2_BASELINE.heights[page.route];
		const reduction = baselineHeight
			? `${(((baselineHeight - design.pageHeight) / baselineHeight) * 100).toFixed(1)}%`
			: '—';
		const bandSummary = (design.bands ?? [])
			.map(
				(band, index) =>
					`B${index + 1} ${band.height}px/${band.stars}★/${band.stickers}stk/${band.stamps}stp/${band.prints}pr`,
			)
			.join(' ');
		console.log(
			`  ${routeLabel(page)}: ${design.pageHeight}px (${reduction} vs v2 ${baselineHeight ?? '—'}); bands ${totals.bands} [${bandSummary}]; tickers ${totals.tickers}, stickers ${totals.stickers}, stamps ${totals.stamps}, tapes ${totals.tapes}, cropmarks ${totals.cropmarks}, stars ${totals.stars}, cta ${totals.ctaBars} (main ${totals.ctaByRegion?.main}), prints ${totals.prints} excl backdrop, cutouts ${totals.cutouts} (taped ${totals.cutoutsTaped}, torn ${totals.cutoutsTorn}), oxblood ${(totals.oxbloodElements ?? []).length}, goldFills ${totals.goldLargeFills}, legacyRedBands ${totals.legacyRedBands}, clipped ${(design.clippedAtSheetTop ?? []).length}, occluded ${(design.occludedHeadlines ?? []).length}, duplicate ${(design.duplicateText ?? []).length}`,
		);
	}
	const homePage = pages.find((page) => page.locale === 'ru' && page.route === 'home');
	if (homePage?.design) {
		const totals = homePage.design.totals;
		console.log(
			`\nhome budget check (v3): height ${homePage.design.pageHeight}px [target ${V3_BUDGETS.home.minHeight}-${V3_BUDGETS.home.maxHeight}], bands ${totals.bands}/${V3_BUDGETS.home.maxBands}, tickers ${totals.tickers}/${V3_BUDGETS.home.maxTickers}, stickers ${totals.stickers}/${V3_BUDGETS.home.maxStickers}, cta main ${totals.ctaByRegion?.main}/${V3_BUDGETS.home.maxCtaBars}, prints ${totals.prints}/${V3_BUDGETS.home.maxPrints}, oxblood ${(totals.oxbloodElements ?? []).length}/${V3_BUDGETS.page.maxOxbloodElements}, gold fills ${totals.goldLargeFills}/0, legacy red bands ${totals.legacyRedBands}/0`,
		);
	}
	const severityOrder = {blocker: 0, major: 1, minor: 2, nit: 3};
	const findings = [...(result.findings ?? [])].sort(
		(first, second) => severityOrder[first.severity] - severityOrder[second.severity],
	);
	console.log(`findings: ${findings.length}`);
	for (const finding of findings) {
		console.log(`  [${finding.severity}] ${finding.area}: ${finding.detail}`);
	}
	const perf = pages.filter((page) => page.dom?.perf).map((page) => page.dom.perf);
	if (perf.length > 0) {
		const average = (values) =>
			Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
		console.log(
			`performance (local prod build): FCP ${average(perf.map((item) => item.fcp ?? 0))}ms, LCP ${average(perf.map((item) => item.lcp ?? 0))}ms, CLS ${average(perf.map((item) => item.cls ?? 0))}, transfer ${average(perf.map((item) => item.transferKb ?? 0))}KiB, requests ${average(perf.map((item) => item.requests ?? 0))}`,
		);
		const zoomFailures = pages.filter((page) => page.textZoom200?.overflow > 1);
		console.log(`text zoom 200% overflow failures: ${zoomFailures.length}/${pages.length}`);
	}
	const verdict = findings.some((finding) => finding.severity === 'blocker')
		? 'NOT READY (blockers)'
		: findings.some((finding) => finding.severity === 'major')
			? 'NOT READY (majors)'
			: 'READY';
	console.log(`verdict (automated): ${verdict}`);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main() {
	const options = parseArgs(process.argv.slice(2));
	console.log(`QA audit: base=${options.base} site=${options.site} out=${options.out}`);
	const outDir = resolve(ROOT, options.out);
	await mkdir(outDir, {recursive: true});

	let http;
	try {
		const probe = await fetch(`${options.base.replace(/\/$/, '')}/ru`, {redirect: 'manual'});
		if (probe.status !== 200) throw new Error(`HTTP ${probe.status}`);
		http = await httpChecks(options);
		console.log('HTTP checks done');
	} catch (error) {
		console.error(`cannot reach ${options.base}: ${error}`);
		console.error('Start the production server first: pnpm start -p 3456');
		process.exit(1);
	}

	const chromePort = await findFreePort(options.chromePort);
	const chrome = await launchChrome(chromePort);
	console.log(`Chrome ${chrome.version.Browser} started on port ${chromePort}`);
	let result;
	try {
		const target = await openPageTarget(chromePort);
		const client = new CdpClient(target.webSocketDebuggerUrl);
		await client.ready;
		const {sessionId} = await client.send('Target.attachToTarget', {
			targetId: target.id,
			flatten: true,
		});
		const browserResult = await audit(options, client, sessionId);
		const {findings, interactions} = analyse(options, http, browserResult);
		result = {
			meta: {
				base: options.base,
				site: options.site,
				generatedAt: new Date().toISOString(),
				chrome: chrome.version.Browser,
				node: process.version,
				clock: 'Europe/Minsk',
			},
			http,
			browser: browserResult,
			interactions,
			findings,
		};
		printSummary(result);
		client.close();
	} finally {
		chrome.process.kill('SIGKILL');
		await sleep(300);
		rmSync(CHROME_PROFILE, {recursive: true, force: true});
	}

	await writeFile(join(outDir, 'browser-audit.json'), JSON.stringify(result, null, 1), 'utf8');
	console.log(`\nreport written to ${join(options.out, 'browser-audit.json')}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
