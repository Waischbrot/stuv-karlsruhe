/** ISO weekdays: 1 = Montag … 7 = Sonntag. */
export const WEEKDAYS = [
	'Montag',
	'Dienstag',
	'Mittwoch',
	'Donnerstag',
	'Freitag',
	'Samstag',
	'Sonntag'
] as const;

export function weekdayLabel(weekday: number): string {
	return WEEKDAYS[weekday - 1] ?? '';
}

/** Always returns all 7 days (Montag first); items keep their input order. */
export function groupByWeekday<T extends { weekday: number }>(items: T[]) {
	return WEEKDAYS.map((label, i) => ({
		weekday: i + 1,
		label,
		items: items.filter((item) => item.weekday === i + 1)
	}));
}

/** Today's ISO weekday (1..7) in the given time zone. */
export function isoWeekday(date: Date, timeZone: string): number {
	const short = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date);
	return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(short) + 1;
}
