import { requireAdmin } from '#lib/server/guard.ts';
import { text } from '#lib/server/form.ts';
import { deleteFeedback, listFeedback, RETENTION_DAYS } from '#lib/server/services/feedback.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	return { messages: await listFeedback(), retentionDays: RETENTION_DAYS };
};

export const actions: Actions = {
	delete: async ({ request, locals }) => {
		requireAdmin(locals);
		await deleteFeedback(text(await request.formData(), 'id'));
	}
};
