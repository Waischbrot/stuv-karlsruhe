import { fail, redirect } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { APIError } from 'better-auth/api';
import { auth } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

/** Only allow same-site relative redirects after login. */
const safeNext = (value: string | null) => (value && /^\/(?!\/)/.test(value) ? value : '/studio');

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('next')));
};

export const actions: Actions = {
	default: async ({ request, url }) => {
		const form = await request.formData();
		const email = text(form, 'email');
		try {
			await auth.api.signInEmail({
				body: { email, password: text(form, 'password') },
				headers: request.headers
			});
		} catch (e) {
			if (e instanceof APIError) return fail(400, { email, error: 'E-Mail oder Passwort falsch.' });
			throw e;
		}
		redirect(303, safeNext(url.searchParams.get('next')));
	}
};
