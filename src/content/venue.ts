/**
 * Language-independent venue facts.
 *
 * Opening hours are local time (Europe/Minsk, UTC+3) and follow the schedule the
 * venue publishes on its own Instagram (post of 2023-07-28) and in public
 * listings (spr.by, updated 2026-09-21; Restaurant Guru). Tuesday and Wednesday
 * are closed — see `docs/content/source-data.md`. Day labels live in
 * `messages/*.json` under `weekdays`; the localized "closed" label is
 * `common.closed`.
 */

export type DayHours = {
	/** Opening time, `HH:MM`. Empty when the venue is closed all day. */
	open: string;
	/** Closing time, `HH:MM`; smaller than `open` means after midnight. */
	close: string;
	/** Closed all day; render the `common.closed` label instead of the times. */
	closed?: boolean;
};

export const hours: readonly DayHours[] = [
	{open: '14:00', close: '23:00'}, // Monday
	{open: '', close: '', closed: true}, // Tuesday — closed
	{open: '', close: '', closed: true}, // Wednesday — closed
	{open: '14:00', close: '00:00'}, // Thursday
	{open: '14:00', close: '02:00'}, // Friday
	{open: '14:00', close: '02:00'}, // Saturday
	{open: '14:00', close: '00:00'}, // Sunday
] as const;

/**
 * Services the venue confirms on its own channels: two billiard tables (Russian
 * pyramid and American pool, red and green cloth), PlayStation 5 with the games
 * listed in the catalogues, and a table-football table ("кикер").
 */
export const games = {
	billiards: {tables: 2, cloths: ['red', 'green'], formats: ['russian', 'american']},
	playstation: {console: 'PlayStation 5'},
	tableFootball: true,
} as const;
