import { error } from '@sveltejs/kit';
import { getBySlug } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const page = await getBySlug(params.slug, ['page'], Boolean(locals.user));
	if (!page) error(404, 'Seite nicht gefunden');
	return { page, editId: page.id };
};
