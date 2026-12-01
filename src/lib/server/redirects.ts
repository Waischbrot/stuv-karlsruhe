/** Old WordPress URLs → new paths, so links from Instagram, pretix etc. keep working. */
export const LEGACY_REDIRECTS: Record<string, string> = {
	'/contact': '/ueber-uns',
	'/kontakt': '/ueber-uns#kontakt',
	'/referate': '/ueber-uns',
	'/wo-ist-der-stuv-raum': '/ueber-uns',
	'/events': '/posts',
	'/events-anstehendes': '/posts',
	'/events-anstehendes/ersti-monat-2': '/posts',
	'/datenschutzerklaerung': '/datenschutz',
	'/whatsapp-community-link': '/links',
	'/tipps-in-karlsruhe': '/links',
	'/wohnen-in-ka': '/links',
	'/bibliothek': '/links',
	'/beratung': '/links',
	'/pruefungen': '/links',
	'/parken': '/links',
	'/rapla-dualis': '/links',
	'/drucken': '/links',
	'/dhbewell': '/links'
};

export function legacyRedirect(pathname: string): string | undefined {
	return LEGACY_REDIRECTS[pathname.replace(/\/+$/, '') || '/'];
}
