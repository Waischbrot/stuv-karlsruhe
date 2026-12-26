import { fail, redirect } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { APIError } from 'better-auth/api';
import { auth } from '#lib/server/auth.ts';
import { createRateLimiter } from '#lib/server/rate-limit.ts';
import type { Actions, PageServerLoad } from './$types';

const WINDOW_MS = 15 * 60 * 1000;
const allowAccount = createRateLimiter(5, WINDOW_MS); // per IP + email
const allowIp = createRateLimiter(20, WINDOW_MS);
const allowGlobal = createRateLimiter(200, WINDOW_MS);

/** Only allow same-origin paths after login (no `//host`, `/\host`, control chars). */
function safeNext(value: string | null, origin: string) {
	if (!value || !value.startsWith('/') || /[\\\p{Cc}]/u.test(value)) return '/studio';
	const target = new URL(value, origin);
	return target.origin === origin ? target.pathname + target.search + target.hash : '/studio';
}

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('next'), url.origin));
};

export const actions: Actions = {
	default: async ({ request, url, getClientAddress }) => {
		const form = await request.formData();
		const email = text(form, 'email');
		const ip = getClientAddress();
		if (
			!allowGlobal('global') ||
			!allowIp(ip) ||
			!allowAccount(`${ip}\n${email.trim().toLowerCase()}`)
		)
			return fail(429, { email, error: 'Zu viele Versuche. Bitte warte 15 Minuten.' });
		try {
			await auth.api.signInEmail({
				body: { email, password: text(form, 'password') },
				headers: request.headers
			});
		} catch (e) {
			if (e instanceof APIError) return fail(400, { email, error: 'E-Mail oder Passwort falsch.' });
			throw e;
		}
		redirect(303, safeNext(url.searchParams.get('next'), url.origin));
	}
};
