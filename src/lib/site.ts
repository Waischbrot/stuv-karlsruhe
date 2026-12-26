/** Static site facts. Change here, not in components. */
export const site = {
	name: 'StuV Karlsruhe',
	longName: 'Studierendenvertretung der DHBW Karlsruhe',
	tagline: 'Die Studierendenvertretung der DHBW Karlsruhe',
	/** Default meta description: what Google and link previews show when a page has none. */
	description:
		'Die StuV ist die Studierendenvertretung der DHBW Karlsruhe. Wir organisieren Partys und Events, vertreten die Studis gegenüber der Hochschule und helfen bei Fragen rund ums duale Studium.',
	meeting: { label: 'StuV Sitzung', room: 'Raum B353', day: 'Dienstag', time: '18 Uhr' },
	address: [
		'Studierendenvertretung Karlsruhe',
		'DHBW Karlsruhe',
		'Erzbergerstraße 121',
		'76133 Karlsruhe'
	],
	email: 'stuv@dhbw-karlsruhe.de',
	instagram: {
		handle: '@stuv.karlsruhe.dhbw',
		url: 'https://www.instagram.com/stuv.karlsruhe.dhbw/',
		dm: 'https://ig.me/m/stuv.karlsruhe.dhbw'
	},
	whatsapp: {
		community: 'https://moodle.dhbw.de/course/view.php?id=7989',
		// TODO(StuV): echte Links eintragen (Sportgruppe, Merch-Bestellungen)
		sport: 'https://chat.whatsapp.com/PLATZHALTER-SPORT',
		merch: 'https://wa.me/490000000000'
	},
	tickets: 'https://tickets.stuv-karlsruhe.de/',
	/** Krokki pose per info page (slug → preferred pose, then fallbacks). */
	pageMascot: { ada: ['abschluss', 'cap'] } as Record<string, string[]>
} as const;

/**
 * The site's sections, single source for header (desktop + mobile), footer and the
 * "Alles von der StuV" overview on the home page. Order = importance for students.
 * Home is the logo, legal pages live only in the footer.
 */
export const nav = [
	{ href: '/posts', label: 'News', teaser: 'Events, Partys und was an der DHBW gerade los ist.' },
	{
		href: '/hochschulsport',
		label: 'Sport',
		teaser: 'Basketball, Volleyball, Badminton, Laufen und Bouldern. Kostenlos für alle Studis.'
	},
	{ href: '/merch', label: 'Merch', teaser: 'Hoodies und Shirts mit Karlsruhe-Print.' },
	{
		href: '/studi-guide',
		label: 'Studi-Guide',
		teaser: 'Alles, was du im Studium an der DHBW Karlsruhe wirklich brauchst.'
	},
	{
		href: '/ada',
		label: 'AdA-Schein',
		teaser: 'Werde offiziell Ausbilder*in, neben dem Studium und direkt am Campus.'
	},
	{
		href: '/ueber-uns',
		label: 'Über uns',
		teaser: 'Studis für Studis. Wer wir sind und wie du dabei bist.'
	},
	{
		href: '/kummerkasten',
		label: 'Kummerkasten',
		teaser: 'Sag uns anonym, was im Studium nicht rund läuft.'
	}
] as const;

export const legalNav = [
	{ href: '/impressum', label: 'Impressum' },
	{ href: '/datenschutz', label: 'Datenschutz' }
] as const;

/** Uni portals students need constantly. Shown on home and /links. */
export const studyLinks = [
	{ href: 'https://dualis.dhbw.de/', label: 'Dualis' },
	{ href: 'https://rapla.dhbw-karlsruhe.de/', label: 'Rapla' },
	{ href: 'https://moodle.dhbw.de/', label: 'Moodle' },
	{ href: 'https://www.karlsruhe.dhbw.de/bibliothek.html', label: 'Bibliothek' },
	{ href: 'https://www.karlsruhe.dhbw.de/beratung.html', label: 'Beratung' }
] as const;

/** Linktree replacement for the Instagram bio (/links). */
export const links = [
	{ href: '/posts', label: 'News und Events' },
	{ href: site.tickets, label: 'Event-Tickets' },
	{ href: site.whatsapp.community, label: 'WhatsApp-Community (via Moodle)' },
	{ href: '/kummerkasten', label: 'Kummerkasten (anonym)' },
	{ href: '/merch', label: 'Merch' },
	{ href: '/hochschulsport', label: 'Hochschulsport' },
	{ href: '/ueber-uns', label: 'Mitmachen' },
	{ href: '/', label: 'Website' }
] as const;
