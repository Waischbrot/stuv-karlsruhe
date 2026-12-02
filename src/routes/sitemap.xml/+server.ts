import { listPublicPaths } from '#lib/server/services/entries.ts';
import type { RequestHandler } from './$types';

const STATIC = [
	'/',
	'/posts',
	'/merch',
	'/hochschulsport',
	'/kummerkasten',
	'/links',
	'/impressum',
	'/datenschutz'
];

/** Sitemap for Google: fixed pages plus every published post, event and info page. */
export const GET: RequestHandler = async ({ url }) => {
	const entries = await listPublicPaths();
	const urls = [
		...STATIC.map((path) => ({ path, lastmod: null as Date | null })),
		...entries.map((e) => ({
			path: e.kind === 'page' ? `/${e.slug}` : `/posts/${e.slug}`,
			lastmod: e.updatedAt
		}))
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) =>
			`  <url><loc>${url.origin}${u.path}</loc>${u.lastmod ? `<lastmod>${u.lastmod.toISOString()}</lastmod>` : ''}</url>`
	)
	.join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
