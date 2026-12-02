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

export const nav = [
	{ href: '/', label: 'Home' },
	{ href: '/posts', label: 'News' },
	{ href: '/merch', label: 'Merch' },
	{ href: '/hochschulsport', label: 'Sport' },
	{ href: '/studi-guide', label: 'Studi-Guide' },
	{ href: '/ueber-uns', label: 'Über uns' },
	{ href: '/kummerkasten', label: 'Kummerkasten' }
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
