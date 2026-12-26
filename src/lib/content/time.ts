/** All dates are stored in UTC and shown/edited in Karlsruhe local time. */
export const TZ = 'Europe/Berlin';

const partsFormatter = new Intl.DateTimeFormat('en-US', {
	timeZone: TZ,
	hourCycle: 'h23',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit'
});

function berlinParts(d: Date) {
	const p = Object.fromEntries(partsFormatter.formatToParts(d).map((x) => [x.type, x.value]));
	return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute };
}

function offsetMs(d: Date): number {
	const p = berlinParts(d);
	return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - Math.floor(d.getTime() / 60_000) * 60_000;
}

/** `"2026-12-12T20:00"` (Berlin wall clock, as from `<input type="datetime-local">`) → Date. */
export function parseBerlinLocal(value: string): Date | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
	if (!m) return null;
	const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
	let ts = wall - offsetMs(new Date(wall));
	const corrected = offsetMs(new Date(ts));
	if (wall - corrected !== ts) ts = wall - corrected; // DST boundary
	return new Date(ts);
}

/** Date → `"YYYY-MM-DDTHH:mm"` in Berlin time, for `datetime-local` inputs. */
export function toBerlinLocal(date: Date): string {
	const p = berlinParts(date);
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.min)}`;
}

const dateFmt = new Intl.DateTimeFormat('de-DE', {
	timeZone: TZ,
	weekday: 'short',
	day: '2-digit',
	month: 'long',
	year: 'numeric'
});
const timeFmt = new Intl.DateTimeFormat('de-DE', {
	timeZone: TZ,
	hour: '2-digit',
	minute: '2-digit'
});

const shortFmt = new Intl.DateTimeFormat('de-DE', {
	timeZone: TZ,
	weekday: 'short',
	day: 'numeric',
	month: 'short'
});

const shortYearFmt = new Intl.DateTimeFormat('de-DE', {
	timeZone: TZ,
	weekday: 'short',
	day: 'numeric',
	month: 'short',
	year: 'numeric'
});
const yearFmt = new Intl.DateTimeFormat('de-DE', { timeZone: TZ, year: 'numeric' });

export const formatDate = (d: Date) => dateFmt.format(d);
/** `Sa., 12. Dez.` for compact lists, with year (`Sa., 12. Dez. 2025`) outside the current year. */
export const formatShortDate = (d: Date, now = new Date()) =>
	(yearFmt.format(d) === yearFmt.format(now) ? shortFmt : shortYearFmt).format(d);
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatDateTime = (d: Date) => `${dateFmt.format(d)}, ${timeFmt.format(d)} Uhr`;
