import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/guard.ts';
import { parseId, text } from '#lib/server/form.ts';
import { deleteFeedback, listFeedback, RETENTION_DAYS } from '#lib/server/services/feedback.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	return { messages: await listFeedback(), retentionDays: RETENTION_DAYS };
};

export const actions: Actions = {
	delete: async ({ request, locals }) => {
		requireAdmin(locals);
		const id = parseId(text(await request.formData(), 'id'));
		if (!id) return fail(400, { error: 'Ungültige Nachricht' });
		await deleteFeedback(id);
		return { deleted: true };
	}
};
