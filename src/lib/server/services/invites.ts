import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { ORIGIN } from '$app/env/private';
import { auth, type Role } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { invite, user } from '#lib/server/db/schema.ts';

const VALID_DAYS = 7;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

/** Creates a one-time invite and returns the link. The plain token is never stored. */
export async function createInvite(email: string, role: Role, createdBy: string | null) {
	const token = randomBytes(32).toString('base64url');
	await db.insert(invite).values({
		tokenHash: hash(token),
		email: email.toLowerCase(),
		role,
		createdBy,
		expiresAt: new Date(Date.now() + VALID_DAYS * 86_400_000)
	});
	return `${ORIGIN}/einladung/${token}`;
}

export async function findOpenInvite(token: string) {
	const [found] = await db
		.select()
		.from(invite)
		.where(
			and(
				eq(invite.tokenHash, hash(token)),
				isNull(invite.usedAt),
				gt(invite.expiresAt, new Date())
			)
		)
		.limit(1);
	return found;
}

/** Marks the invite used first (prevents double use), then creates the account. */
export async function acceptInvite(token: string, name: string, password: string) {
	const [claimed] = await db
		.update(invite)
		.set({ usedAt: new Date() })
		.where(
			and(
				eq(invite.tokenHash, hash(token)),
				isNull(invite.usedAt),
				gt(invite.expiresAt, new Date())
			)
		)
		.returning();
	if (!claimed) return false;
	await auth.api.createUser({
		body: { email: claimed.email, password, name, role: claimed.role as Role }
	});
	return true;
}

export function listOpenInvites() {
	return db
		.select({ id: invite.id, email: invite.email, role: invite.role, expiresAt: invite.expiresAt })
		.from(invite)
		.where(and(isNull(invite.usedAt), gt(invite.expiresAt, new Date())))
		.orderBy(desc(invite.createdAt));
}

export async function revokeInvite(id: string) {
	await db.delete(invite).where(eq(invite.id, id));
}

export async function hasAnyUser() {
	const [row] = await db.select({ id: user.id }).from(user).limit(1);
	return Boolean(row);
}
