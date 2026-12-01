const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** "Ersti-Party 2026: Über den Wolken!" → "ersti-party-2026-ueber-den-wolken" */
export function slugify(input: string): string {
	return input
		.toLowerCase()
		.replace(/[äöüß]/g, (c) => UMLAUTS[c])
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80)
		.replace(/-+$/g, '');
}
