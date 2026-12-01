/** Static site facts. Change here, not in components. */
export const site = {
	name: 'StuV Karlsruhe',
	tagline: 'Die Studierendenvertretung der DHBW Karlsruhe',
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
		url: 'https://www.instagram.com/stuv.karlsruhe.dhbw/'
	},
	whatsapp: 'https://moodle.dhbw.de/course/view.php?id=7989',
	tickets: 'https://tickets.stuv-karlsruhe.de/'
} as const;

export const nav = [
	{ href: '/events', label: 'Events' },
	{ href: '/posts', label: 'News' },
	{ href: '/ueber-uns', label: 'Über uns' },
	{ href: '/studi-guide', label: 'Studi-Guide' },
	{ href: '/kummerkasten', label: 'Kummerkasten' }
] as const;

/** Linktree replacement for the Instagram bio (/links). */
export const links = [
	{ href: '/events', label: 'Nächste Events' },
	{ href: site.tickets, label: 'Tickets' },
	{ href: site.whatsapp, label: 'WhatsApp-Community (via Moodle)' },
	{ href: '/kummerkasten', label: 'Kummerkasten (anonym)' },
	{ href: '/merch', label: 'Merch' },
	{ href: '/ueber-uns', label: 'Mitmachen' },
	{ href: '/', label: 'Website' }
] as const;
