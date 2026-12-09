/**
 * Language-independent venue facts.
 *
 * Opening hours are local time (Europe/Minsk, UTC+3) and follow the venue's
 * published schedule. Tuesday and Wednesday are not published by the venue's
 * review listings — they are mirrored from the weekday pattern and flagged in
 * `docs/content/source-data.md` for confirmation with the owner.
 * Day labels live in `messages/*.json` under `weekdays`.
 */

export type DayHours = {
	/** Opening time, `HH:MM`. */
	open: string;
	/** Closing time, `HH:MM`; smaller than `open` means after midnight. */
	close: string;
};

export const hours: readonly DayHours[] = [
	{open: '14:00', close: '23:00'}, // Monday
	{open: '14:00', close: '23:00'}, // Tuesday — unconfirmed
	{open: '14:00', close: '23:00'}, // Wednesday — unconfirmed
	{open: '14:00', close: '00:00'}, // Thursday
	{open: '14:00', close: '02:00'}, // Friday
	{open: '14:00', close: '02:00'}, // Saturday
	{open: '14:00', close: '00:00'}, // Sunday
] as const;

export const games = {
	billiards: {tables: 2, formats: ['russian', 'american']},
	playstation: {console: 'PlayStation 5'},
	tableFootball: true,
} as const;
