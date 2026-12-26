import { asc, eq } from 'drizzle-orm';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/schema.ts';

export function listUsers() {
	return db
		.select({ id: user.id, name: user.name, email: user.email, role: user.role })
		.from(user)
		.orderBy(asc(user.name));
}

/** Deletes the account and its sessions. `headers` must belong to an admin session. */
export async function removeUser(userId: string, headers: Headers) {
	await auth.api.removeUser({ body: { userId }, headers });
}

export async function hasAnyUser() {
	const [row] = await db.select({ id: user.id }).from(user).limit(1);
	return Boolean(row);
}

export async function emailHasAccount(email: string) {
	const [row] = await db
		.select({ id: user.id })
		.from(user)
		.where(eq(user.email, email.trim().toLowerCase()))
		.limit(1);
	return Boolean(row);
}
