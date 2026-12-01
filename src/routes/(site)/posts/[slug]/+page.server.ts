import { error } from '@sveltejs/kit';
import { getBySlug } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const entry = await getBySlug(params.slug, ['post', 'event'], Boolean(locals.user));
	if (!entry) error(404, 'Beitrag nicht gefunden');
	return { entry, editId: entry.id };
};
