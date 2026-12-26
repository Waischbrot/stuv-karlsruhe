import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { ORIGIN } from '$app/env/private';
import { APIError } from 'better-auth/api';
import type { Role } from '#lib/content/invite.ts';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { invite } from '#lib/server/db/schema.ts';

const DAY_MS = 86_400_000;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

/**
 * Creates a one-time invite and returns the link. The plain token is never stored.
 * Valid 7 days by default; the bootstrap invite (logged on startup) uses a shorter `validMs`.
 */
export async function createInvite(
	email: string,
	role: Role,
	createdBy: string | null,
	validMs = 7 * DAY_MS
) {
	const token = randomBytes(32).toString('base64url');
	await db.insert(invite).values({
		tokenHash: hash(token),
		email: email.toLowerCase(),
		role,
		createdBy,
		expiresAt: new Date(Date.now() + validMs)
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

export type AcceptResult = { ok: true; email: string } | { ok: false; error: 'invalid' | 'exists' };

/**
 * Claims the invite first (prevents double use), then creates the account.
 * If account creation fails, the claim is undone so the link keeps working.
 */
export async function acceptInvite(
	token: string,
	name: string,
	password: string
): Promise<AcceptResult> {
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
	if (!claimed) return { ok: false, error: 'invalid' };
	try {
		await auth.api.createUser({
			body: { email: claimed.email, password, name, role: claimed.role }
		});
	} catch (e) {
		await db.update(invite).set({ usedAt: null }).where(eq(invite.id, claimed.id));
		if (e instanceof APIError && e.body?.code?.startsWith('USER_ALREADY_EXISTS'))
			return { ok: false, error: 'exists' };
		throw e;
	}
	return { ok: true, email: claimed.email };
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
