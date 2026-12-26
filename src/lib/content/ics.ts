// iCalendar (RFC 5545) export for a single event, so visitors can add it to their calendar.

type IcsEvent = {
	slug: string;
	title: string;
	excerpt: string;
	location: string;
	startsAt: Date;
	endsAt: Date | null;
	updatedAt: Date;
};

const stamp = (d: Date) =>
	d
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}/, '');
const escape = (s: string) =>
	s
		.replace(/\\/g, '\\\\')
		.replace(/\r/g, '')
		.replace(/\n/g, '\\n')
		.replace(/([,;])/g, '\\$1');

/** Lines longer than 75 octets are folded with CRLF + space. */
function fold(line: string): string {
	const out: string[] = [];
	let rest = line;
	while (new TextEncoder().encode(rest).length > 75) {
		let cut = 74;
		while (new TextEncoder().encode(rest.slice(0, cut)).length > 74) cut--;
		out.push(rest.slice(0, cut));
		rest = ' ' + rest.slice(cut);
	}
	out.push(rest);
	return out.join('\r\n');
}

/** Events without an end get three hours. */
export function toIcs(e: IcsEvent, origin: string): string {
	const end = e.endsAt ?? new Date(e.startsAt.getTime() + 3 * 3600_000);
	const url = `${origin}/posts/${e.slug}`;
	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//StuV Karlsruhe//Website//DE',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		'BEGIN:VEVENT',
		`UID:${e.slug}@stuv-karlsruhe.de`,
		`DTSTAMP:${stamp(e.updatedAt)}`,
		`DTSTART:${stamp(e.startsAt)}`,
		`DTEND:${stamp(end)}`,
		`SUMMARY:${escape(e.title)}`,
		e.location && `LOCATION:${escape(e.location)}`,
		`DESCRIPTION:${escape([e.excerpt, url].filter(Boolean).join('\n\n'))}`,
		`URL:${url}`,
		'END:VEVENT',
		'END:VCALENDAR'
	]
		.filter(Boolean)
		.map((l) => fold(l))
		.join('\r\n')
		.concat('\r\n');
}
