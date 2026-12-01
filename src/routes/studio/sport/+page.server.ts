import { fail } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { requireUser } from '#lib/server/guard.ts';
import {
	createSportSession,
	deleteSportSession,
	listSportSessions,
	sportSchema,
	updateSportSession
} from '#lib/server/services/sport.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireUser(locals, url);
	return { sessions: await listSportSessions() };
};

function parse(data: FormData) {
	return sportSchema.safeParse({
		sport: text(data, 'sport'),
		weekday: text(data, 'weekday'),
		startTime: text(data, 'startTime'),
		endTime: text(data, 'endTime'),
		location: text(data, 'location'),
		note: text(data, 'note')
	});
}

export const actions: Actions = {
	create: async ({ request, locals }) => {
		requireUser(locals);
		const parsed = parse(await request.formData());
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0].message });
		await createSportSession(parsed.data);
		return { saved: true };
	},
	update: async ({ request, locals }) => {
		requireUser(locals);
		const data = await request.formData();
		const parsed = parse(data);
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0].message });
		await updateSportSession(text(data, 'id'), parsed.data);
		return { saved: true };
	},
	delete: async ({ request, locals }) => {
		requireUser(locals);
		await deleteSportSession(text(await request.formData(), 'id'));
	}
};
