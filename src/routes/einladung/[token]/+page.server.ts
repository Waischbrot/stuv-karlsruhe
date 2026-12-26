import { error, fail, redirect } from '@sveltejs/kit';
import { text, validate } from '#lib/server/form.ts';
import { acceptInviteSchema } from '#lib/content/invite.ts';
import { auth } from '#lib/server/auth.ts';
import { createRateLimiter } from '#lib/server/rate-limit.ts';
import { acceptInvite, findOpenInvite } from '#lib/server/services/invites.ts';
import type { Actions, PageServerLoad } from './$types';

const allowIp = createRateLimiter(10, 15 * 60 * 1000);
const allowGlobal = createRateLimiter(100, 15 * 60 * 1000);

export const load: PageServerLoad = async ({ params }) => {
	const invite = await findOpenInvite(params.token);
	if (!invite) error(404, 'Einladung ungültig oder abgelaufen');
	return { email: invite.email };
};

export const actions: Actions = {
	default: async ({ params, request, getClientAddress }) => {
		const fd = await request.formData();
		const form = {
			name: text(fd, 'name'),
			password: text(fd, 'password'),
			confirm: text(fd, 'confirm')
		};
		if (!allowIp(getClientAddress()) || !allowGlobal('global'))
			return fail(429, { name: form.name, error: 'Zu viele Versuche. Bitte warte kurz.' });
		const parsed = validate(acceptInviteSchema, form, { name: form.name });
		if ('failure' in parsed) return parsed.failure;
		const { data } = parsed;

		const result = await acceptInvite(params.token, data.name, data.password);
		if (!result.ok) {
			if (result.error === 'exists')
				return fail(409, {
					name: form.name,
					error: 'Für diese E-Mail gibt es schon einen Account. Melde dich einfach an.'
				});
			error(404, 'Einladung ungültig oder abgelaufen');
		}
		await auth.api.signInEmail({
			body: { email: result.email, password: data.password },
			headers: request.headers
		});
		redirect(303, '/studio');
	}
};
