/**
 * Poster catalogue strings are authored with the printed leading colon
 * (`: LABEL`). The `.label` CSS class renders that colon itself, so strings
 * passed through `.label` must be stripped first to avoid `:: LABEL`.
 */
export function stripPrintColon(value: string): string {
	return value.replace(/^\s*:\s*/, '');
}
