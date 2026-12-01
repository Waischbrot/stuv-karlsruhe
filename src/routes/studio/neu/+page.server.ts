import { redirect } from '@sveltejs/kit';
import { ENTRY_KINDS, type EntryKind } from '#lib/content/entry.ts';
import { emptyForm } from '#lib/content/entry-form.ts';
import { requireUser } from '#lib/server/guard.ts';
import { parseEntryForm } from '#lib/server/entry-action.ts';
import { createEntry } from '#lib/server/services/entries.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const param = url.searchParams.get('kind') as EntryKind;
	return { values: emptyForm(ENTRY_KINDS.includes(param) ? param : 'post') };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const user = requireUser(locals);
		const { data, failure } = await parseEntryForm(request);
		if (failure) return failure;
		const created = await createEntry(data, user.id);
		redirect(303, `/studio/${created.id}?saved`);
	}
};
