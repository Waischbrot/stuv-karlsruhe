import type { RequestHandler } from './$types';

/** Everything public may be crawled; the studio and login stay out. */
export const GET: RequestHandler = ({ url }) =>
	new Response(
		[
			'User-agent: *',
			'Allow: /',
			'Disallow: /studio',
			'Disallow: /login',
			'Disallow: /einladung',
			'Disallow: /logout',
			'',
			`Sitemap: ${url.origin}/sitemap.xml`,
			''
		].join('\n'),
		{ headers: { 'content-type': 'text/plain; charset=utf-8' } }
	);
