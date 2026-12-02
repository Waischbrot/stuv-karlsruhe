import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { sequence } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { BOOTSTRAP_ADMIN_EMAIL, ORIGIN } from '$app/env/private';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { seedPages } from '#lib/server/seed/index.ts';
import { legacyRedirect } from '#lib/server/redirects.ts';
import { seedProducts } from '#lib/server/services/products.ts';
import { seedSportSessions } from '#lib/server/services/sport.ts';
import { createInvite, hasAnyUser } from '#lib/server/services/invites.ts';

/** Runs once on server start: migrate → seed → print first admin invite. */
export const init: ServerInit = async () => {
	if (building) return;
	await migrate(db, { migrationsFolder: 'drizzle' });
	await seedPages();
	await seedProducts();
	await seedSportSessions();
	if (BOOTSTRAP_ADMIN_EMAIL && !(await hasAnyUser())) {
		const link = await createInvite(BOOTSTRAP_ADMIN_EMAIL, 'admin', null);
		console.info(`[bootstrap] No users yet. Admin invite for ${BOOTSTRAP_ADMIN_EMAIL}:\n${link}`);
	}
};

const redirects: Handle = ({ event, resolve }) => {
	const target = legacyRedirect(event.url.pathname);
	return target
		? new Response(null, { status: 301, headers: { location: target } })
		: resolve(event);
};

const authentication: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });
	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}
	return svelteKitHandler({ event, resolve, auth, building });
};

const securityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const h = response.headers;
	h.set('X-Content-Type-Options', 'nosniff');
	h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
	h.set('Cross-Origin-Opener-Policy', 'same-origin');
	if (ORIGIN.startsWith('https://'))
		h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	// Studio, login and invites never show up in search results.
	if (/^\/(studio|login|einladung|logout)(\/|$)/.test(event.url.pathname))
		h.set('X-Robots-Tag', 'noindex, nofollow');
	// Logged-in pages must never land in shared caches.
	if (event.locals.user) h.set('Cache-Control', 'private, no-store');
	return response;
};

export const handle = sequence(redirects, securityHeaders, authentication);
