import { fail } from '@sveltejs/kit';
import { parseId, text, validate } from '#lib/server/form.ts';
import { inviteSchema } from '#lib/content/invite.ts';
import { requireAdmin } from '#lib/server/guard.ts';
import { createInvite, listOpenInvites, revokeInvite } from '#lib/server/services/invites.ts';
import { emailHasAccount, listUsers, removeUser } from '#lib/server/services/users.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const me = requireAdmin(locals);
	const [users, invites] = await Promise.all([listUsers(), listOpenInvites()]);
	return { users, invites, meId: me.id };
};

export const actions: Actions = {
	invite: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const fd = await request.formData();
		const parsed = validate(inviteSchema, {
			email: text(fd, 'email'),
			role: text(fd, 'role')
		});
		if ('failure' in parsed) return parsed.failure;
		if (await emailHasAccount(parsed.data.email))
			return fail(400, { error: 'Für diese Adresse gibt es schon einen Account' });
		const link = await createInvite(parsed.data.email, parsed.data.role, me.id);
		return { link };
	},
	revoke: async ({ request, locals }) => {
		requireAdmin(locals);
		const id = parseId(text(await request.formData(), 'id'));
		if (!id) return fail(400, { error: 'Einladung nicht gefunden.' });
		await revokeInvite(id);
	},
	remove: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const userId = text(await request.formData(), 'id');
		if (!userId) return fail(400, { error: 'Account nicht gefunden.' });
		if (userId === me.id) return fail(400, { error: 'Du kannst dich nicht selbst entfernen.' });
		await removeUser(userId, request.headers);
	}
};
