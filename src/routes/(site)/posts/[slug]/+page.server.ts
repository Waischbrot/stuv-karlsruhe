import { error } from '@sveltejs/kit';
import { getBySlug, listFeed } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const [entry, feed] = await Promise.all([
		getBySlug(params.slug, ['post', 'event'], Boolean(locals.user)),
		listFeed(4)
	]);
	if (!entry) error(404, 'Beitrag nicht gefunden');
	return { entry, editId: entry.id, more: feed.filter((e) => e.id !== entry.id).slice(0, 3) };
};
