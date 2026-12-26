import { ORIGIN } from '$app/env/private';

/**
 * Public base URL for canonical links, Open Graph, sitemap and robots.txt.
 * Uses `ORIGIN`, so a proxy or a wrong Host header cannot change absolute URLs.
 */
export function publicOrigin(url: URL): string {
	try {
		return ORIGIN ? new URL(ORIGIN).origin : url.origin;
	} catch {
		return url.origin;
	}
}
