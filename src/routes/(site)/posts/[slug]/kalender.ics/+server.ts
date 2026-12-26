import { error } from '@sveltejs/kit';
import { toIcs } from '#lib/content/ics.ts';
import { publicOrigin } from '#lib/server/origin.ts';
import { getBySlug } from '#lib/server/services/entries.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, url }) => {
	const e = await getBySlug(params.slug, ['event']);
	if (!e?.startsAt) error(404, 'Event nicht gefunden');
	return new Response(toIcs({ ...e, startsAt: e.startsAt }, publicOrigin(url)), {
		headers: {
			'content-type': 'text/calendar; charset=utf-8',
			'content-disposition': `attachment; filename="${e.slug}.ics"`,
			'cache-control': 'public, max-age=300'
		}
	});
};
