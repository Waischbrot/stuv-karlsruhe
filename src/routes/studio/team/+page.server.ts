import { fail } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { asc } from 'drizzle-orm';
import { z } from 'zod';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/schema.ts';
import { requireAdmin } from '#lib/server/guard.ts';
import { createInvite, listOpenInvites, revokeInvite } from '#lib/server/services/invites.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const me = requireAdmin(locals);
	const [users, invites] = await Promise.all([
		db
			.select({ id: user.id, name: user.name, email: user.email, role: user.role })
			.from(user)
			.orderBy(asc(user.name)),
		listOpenInvites()
	]);
	return { users, invites, meId: me.id };
};

const inviteSchema = z.object({
	email: z.email('Ungültige E-Mail'),
	role: z.enum(['user', 'admin'])
});

export const actions: Actions = {
	invite: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const parsed = inviteSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0].message });
		const link = await createInvite(parsed.data.email, parsed.data.role, me.id);
		return { link };
	},
	revoke: async ({ request, locals }) => {
		requireAdmin(locals);
		await revokeInvite(text(await request.formData(), 'id'));
	},
	remove: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const userId = text(await request.formData(), 'id');
		if (userId === me.id) return fail(400, { error: 'Du kannst dich nicht selbst entfernen.' });
		await auth.api.removeUser({ body: { userId }, headers: request.headers });
	}
};
