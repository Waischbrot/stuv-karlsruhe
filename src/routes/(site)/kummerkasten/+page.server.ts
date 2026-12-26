import { fail } from '@sveltejs/kit';
import { feedbackSchema } from '#lib/content/feedback.ts';
import { text, validate } from '#lib/server/form.ts';
import { createFeedback } from '#lib/server/services/feedback.ts';
import { createRateLimiter } from '#lib/server/rate-limit.ts';
import type { Actions } from './$types';

const allow = createRateLimiter(5, 60 * 60 * 1000);
const MIN_FILL_MS = 3000;

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		const values = {
			subject: text(form, 'subject'),
			message: text(form, 'message'),
			contact: text(form, 'contact')
		};

		// Spam traps: hidden honeypot field + implausibly fast submit. Pretend success.
		const startedAt = Number(form.get('t'));
		if (form.get('website') || !startedAt || Date.now() - startedAt < MIN_FILL_MS)
			return { sent: true };
		if (!allow(getClientAddress()))
			return fail(429, { values, error: 'Zu viele Nachrichten. Bitte versuch es später nochmal.' });

		const { data, failure } = validate(feedbackSchema, values, { values });
		if (failure) return failure;

		await createFeedback(data);
		return { sent: true };
	}
};
