/** Old WordPress URLs → new paths, so links from Instagram, pretix etc. keep working. */
export const LEGACY_REDIRECTS: Record<string, string> = {
	'/contact': '/ueber-uns',
	'/kontakt': '/ueber-uns#kontakt',
	'/referate': '/ueber-uns',
	'/wo-ist-der-stuv-raum': '/ueber-uns',
	'/events': '/posts',
	'/events-anstehendes': '/posts',
	'/events-anstehendes/ersti-monat-2': '/posts',
	'/news': '/posts',
	'/blog': '/posts',
	'/sport': '/hochschulsport',
	'/datenschutzerklaerung': '/datenschutz',
	'/whatsapp-community-link': '/links',
	'/tipps-in-karlsruhe': '/studi-guide',
	'/wohnen-in-ka': '/studi-guide',
	'/bibliothek': '/studi-guide',
	'/beratung': '/studi-guide',
	'/pruefungen': '/studi-guide',
	'/parken': '/studi-guide',
	'/rapla-dualis': '/studi-guide',
	'/drucken': '/studi-guide',
	'/dhbewell': '/studi-guide'
};

export function legacyRedirect(pathname: string): string | undefined {
	return LEGACY_REDIRECTS[pathname.replace(/\/+$/, '') || '/'];
}
