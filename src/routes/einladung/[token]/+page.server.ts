import { error, fail, redirect } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { z } from 'zod';
import { auth } from '#lib/server/auth.ts';
import { acceptInvite, findOpenInvite } from '#lib/server/services/invites.ts';
import type { Actions, PageServerLoad } from './$types';

const schema = z
	.object({
		name: z.string().trim().min(2, 'Name fehlt').max(80),
		password: z.string().min(12, 'Passwort braucht mindestens 12 Zeichen').max(128),
		confirm: z.string()
	})
	.refine((v) => v.password === v.confirm, {
		message: 'Passwörter stimmen nicht überein',
		path: ['confirm']
	});

export const load: PageServerLoad = async ({ params }) => {
	const invite = await findOpenInvite(params.token);
	if (!invite) error(404, 'Einladung ungültig oder abgelaufen');
	return { email: invite.email };
};

export const actions: Actions = {
	default: async ({ params, request }) => {
		const fd = await request.formData();
		const form = {
			name: text(fd, 'name'),
			password: text(fd, 'password'),
			confirm: text(fd, 'confirm')
		};
		const parsed = schema.safeParse(form);
		if (!parsed.success)
			return fail(400, { name: form.name, error: parsed.error.issues[0].message });

		const invite = await findOpenInvite(params.token);
		if (!invite || !(await acceptInvite(params.token, parsed.data.name, parsed.data.password))) {
			error(404, 'Einladung ungültig oder abgelaufen');
		}
		await auth.api.signInEmail({
			body: { email: invite.email, password: parsed.data.password },
			headers: request.headers
		});
		redirect(303, '/studio');
	}
};
