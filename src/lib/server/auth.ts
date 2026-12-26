import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { admin } from 'better-auth/plugins';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';

/**
 * Invite-only email/password auth. Public sign-up is disabled;
 * accounts are created server-side from invites (see services/invites.ts).
 * Roles: `admin` (users, inbox, everything) and `user` (= editor).
 */
export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg' }),
	emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
	session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
	rateLimit: { enabled: true, window: 60, max: 30 },
	advanced: { useSecureCookies: ORIGIN.startsWith('https://') },
	plugins: [
		admin({ defaultRole: 'user', adminRoles: ['admin'] }),
		sveltekitCookies(getRequestEvent) // must stay last
	]
});

export type { Role } from '#lib/content/invite.ts';
