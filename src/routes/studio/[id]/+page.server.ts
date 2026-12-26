import { error, fail, redirect } from '@sveltejs/kit';
import { toForm } from '#lib/content/entry-form.ts';
import { requireUser } from '#lib/server/guard.ts';
import { parseId } from '#lib/server/form.ts';
import { parseEntryForm } from '#lib/server/entry-action.ts';
import { deleteEntry, getById, isNavPage, updateEntry } from '#lib/server/services/entries.ts';
import type { Actions, PageServerLoad } from './$types';

/** Invalid UUIDs in the URL are a 404, not a DB error. */
function entryId(raw: string) {
	const id = parseId(raw);
	if (!id) error(404, 'Nicht gefunden');
	return id;
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	requireUser(locals, url);
	const entry = await getById(entryId(params.id));
	if (!entry) error(404, 'Nicht gefunden');
	return { id: entry.id, values: toForm(entry), navPage: isNavPage(entry) };
};

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		requireUser(locals);
		const id = entryId(params.id);
		const { data, failure } = await parseEntryForm(request);
		if (failure) return failure;
		const updated = await updateEntry(id, data);
		if (!updated) error(404, 'Nicht gefunden');
		return { saved: true };
	},
	delete: async ({ params, locals }) => {
		requireUser(locals);
		const deleted = await deleteEntry(entryId(params.id));
		if (!deleted) {
			return fail(400, {
				error: 'Diese Seite ist im Menü verlinkt und kann nicht gelöscht werden'
			});
		}
		redirect(303, '/studio?deleted');
	}
};
