import { publicOrigin } from '#lib/server/origin.ts';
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
			`Sitemap: ${publicOrigin(url)}/sitemap.xml`,
			''
		].join('\n'),
		{ headers: { 'content-type': 'text/plain; charset=utf-8' } }
	);
