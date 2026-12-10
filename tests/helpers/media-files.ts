/**
 * File-system helpers for the media integrity tests.
 *
 * The site ships pre-optimized WebP photography with intrinsic dimensions
 * declared in `src/content/media.ts`; these helpers read the real dimensions
 * from the committed files so the tests can catch manifest drift.
 */

import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, resolve} from 'node:path';

const PUBLIC_DIR = resolve(import.meta.dirname, '../../public');

export type ImageDimensions = {width: number; height: number};

/** Absolute path of a `/public` URL such as `/images/gallery-01.webp`. */
export function publicFile(publicPath: string): string {
	return join(PUBLIC_DIR, publicPath.replace(/^\//, ''));
}

export function publicFileExists(publicPath: string): boolean {
	const file = publicFile(publicPath);
	return existsSync(file) && statSync(file).isFile();
}

export function publicFileSize(publicPath: string): number {
	return statSync(publicFile(publicPath)).size;
}

function assertRiffWebp(buffer: Buffer): string {
	if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
		throw new Error('not a WebP file: missing RIFF/WEBP header');
	}
	return buffer.toString('ascii', 12, 16);
}

/** Reads the canvas dimensions from a WebP container (VP8, VP8L or VP8X). */
export function webpDimensions(buffer: Buffer): ImageDimensions {
	const chunk = assertRiffWebp(buffer);

	if (chunk === 'VP8 ') {
		// Lossy bitstream: 3-byte frame tag, 0x9d 0x01 0x2a start code, then 14-bit dimensions.
		return {
			width: buffer.readUInt16LE(26) & 0x3fff,
			height: buffer.readUInt16LE(28) & 0x3fff,
		};
	}

	if (chunk === 'VP8L') {
		// Lossless bitstream: signature byte, then 14-bit width-1 and height-1.
		const bits = buffer.readUInt32LE(21);
		return {
			width: (bits & 0x3fff) + 1,
			height: ((bits >> 14) & 0x3fff) + 1,
		};
	}

	if (chunk === 'VP8X') {
		// Extended format: flags byte, 3 reserved bytes, then 24-bit canvas size minus one.
		return {
			width: buffer.readUIntLE(24, 3) + 1,
			height: buffer.readUIntLE(27, 3) + 1,
		};
	}

	throw new Error(`unsupported WebP chunk "${chunk}"`);
}

/** Reads the IHDR dimensions from a PNG file. */
export function pngDimensions(buffer: Buffer): ImageDimensions {
	const signature = '89504e470d0a1a0a';
	if (buffer.subarray(0, 8).toString('hex') !== signature) {
		throw new Error('not a PNG file: bad signature');
	}
	if (buffer.toString('ascii', 12, 16) !== 'IHDR') {
		throw new Error('not a PNG file: missing IHDR chunk');
	}
	return {
		width: buffer.readUInt32BE(16),
		height: buffer.readUInt32BE(20),
	};
}

/** Dimensions of a committed public image, selected by file extension. */
export function imageFileDimensions(publicPath: string): ImageDimensions {
	const file = publicFile(publicPath);
	if (!existsSync(file)) throw new Error(`missing public image: ${publicPath}`);
	const buffer = readFileSync(file);
	return publicPath.endsWith('.png') ? pngDimensions(buffer) : webpDimensions(buffer);
}

export type WalkOptions = {
	/** File extensions to include, with a leading dot (lowercase). */
	extensions: readonly string[];
	/** Directory names to skip entirely. */
	skipDirs?: readonly string[];
};

/** Recursively lists files under a directory, filtered by extension. */
export function walkFiles(root: string, options: WalkOptions): string[] {
	const skip = new Set(options.skipDirs ?? ['node_modules', '.next', '.git', '.cache']);
	const found: string[] = [];

	const walk = (dir: string) => {
		for (const entry of readdirSync(dir, {withFileTypes: true})) {
			const absolute = join(dir, entry.name);
			if (entry.isDirectory()) {
				if (!skip.has(entry.name)) walk(absolute);
				continue;
			}
			if (!entry.isFile()) continue;
			const lower = entry.name.toLowerCase();
			if (options.extensions.some((extension) => lower.endsWith(extension))) {
				found.push(absolute);
			}
		}
	};

	walk(root);
	return found.sort();
}

/** Reads a text file as UTF-8. */
export function readText(file: string): string {
	return readFileSync(file, 'utf8');
}

/** Project root (one level above `/tests`). */
export const PROJECT_ROOT = resolve(import.meta.dirname, '../..');
