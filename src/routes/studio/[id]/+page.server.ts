import { error, redirect } from '@sveltejs/kit';
import { toForm } from '#lib/content/entry-form.ts';
import { requireUser } from '#lib/server/guard.ts';
import { parseEntryForm } from '#lib/server/entry-action.ts';
import { deleteEntry, getById, updateEntry } from '#lib/server/services/entries.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const entry = await getById(params.id);
	if (!entry) error(404, 'Nicht gefunden');
	return { id: entry.id, values: toForm(entry) };
};

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		requireUser(locals);
		const { data, failure } = await parseEntryForm(request);
		if (failure) return failure;
		const updated = await updateEntry(params.id, data);
		if (!updated) error(404, 'Nicht gefunden');
		return { saved: true };
	},
	delete: async ({ params, locals }) => {
		requireUser(locals);
		await deleteEntry(params.id);
		redirect(303, '/studio');
	}
};
