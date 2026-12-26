import { fail } from '@sveltejs/kit';
import { sportSchema } from '#lib/content/sport.ts';
import { parseId, text, validate } from '#lib/server/form.ts';
import { requireUser } from '#lib/server/guard.ts';
import { createSport, deleteSport, listSports, updateSport } from '#lib/server/services/sport.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireUser(locals, url);
	return { sports: await listSports() };
};

function parse(form: FormData) {
	return validate(sportSchema, {
		name: text(form, 'name'),
		description: text(form, 'description'),
		audience: text(form, 'audience'),
		schedule: text(form, 'schedule'),
		location: text(form, 'location'),
		bring: text(form, 'bring'),
		whatsapp: text(form, 'whatsapp'),
		sort: text(form, 'sort') || '0',
		active: form.get('active') === 'on'
	});
}

const badId = () => fail(400, { error: 'Ungültige Sportart' });

export const actions: Actions = {
	create: async ({ request, locals }) => {
		requireUser(locals);
		const { data, failure } = parse(await request.formData());
		if (failure) return failure;
		await createSport(data);
		return { created: true };
	},
	update: async ({ request, locals }) => {
		requireUser(locals);
		const form = await request.formData();
		const id = parseId(text(form, 'id'));
		if (!id) return badId();
		const { data, failure } = parse(form);
		if (failure) return failure;
		await updateSport(id, data);
		return { saved: true };
	},
	delete: async ({ request, locals }) => {
		requireUser(locals);
		const id = parseId(text(await request.formData(), 'id'));
		if (!id) return badId();
		await deleteSport(id);
		return { deleted: true };
	}
};
