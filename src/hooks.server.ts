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
import { seedSports } from '#lib/server/services/sport.ts';
import { createInvite } from '#lib/server/services/invites.ts';
import { purgeExpiredFeedback } from '#lib/server/services/feedback.ts';
import { hasAnyUser } from '#lib/server/services/users.ts';

const HOUR_MS = 60 * 60 * 1000;
/** Request bodies above this are rejected, except image uploads (capped by BODY_SIZE_LIMIT). */
const MAX_BODY_BYTES = 1024 * 1024;

/** Runs once on server start: migrate → seed → print first admin invite → purge old feedback. */
export const init: ServerInit = async () => {
	if (building) return;
	await migrate(db, { migrationsFolder: 'drizzle' });
	await seedPages();
	await seedProducts();
	await seedSports();
	if (BOOTSTRAP_ADMIN_EMAIL && !(await hasAnyUser())) {
		const link = await createInvite(BOOTSTRAP_ADMIN_EMAIL, 'admin', null, HOUR_MS);
		console.info(
			`[bootstrap] No users yet. Admin invite for ${BOOTSTRAP_ADMIN_EMAIL} (valid 1 h):\n${link}`
		);
	}
	await purgeExpiredFeedback();
	setInterval(() => void purgeExpiredFeedback().catch(console.error), HOUR_MS).unref();
};

const bodyLimit: Handle = ({ event, resolve }) => {
	const length = Number(event.request.headers.get('content-length'));
	if (length > MAX_BODY_BYTES && event.url.pathname !== '/studio/upload')
		return new Response('Payload Too Large', { status: 413 });
	return resolve(event);
};

const redirects: Handle = ({ event, resolve }) => {
	const target = legacyRedirect(event.url.pathname);
	return target
		? new Response(null, { status: 301, headers: { location: target } })
		: resolve(event);
};

const authentication: Handle = async ({ event, resolve }) => {
	// The app only calls `auth.api.*` server-side; the public Better Auth endpoints stay closed.
	if (/^\/api\/auth(\/|$)/.test(event.url.pathname))
		return new Response('Not Found', { status: 404 });
	const session = await auth.api.getSession({ headers: event.request.headers });
	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}
	return svelteKitHandler({ event, resolve, auth, building });
};

/**
 * Central gate for the studio. Load functions alone are not enough: data requests
 * (`__data.json?x-sveltekit-invalidated=…`) can skip the layout load.
 */
const studioGuard: Handle = ({ event, resolve }) => {
	const { pathname, search } = event.url;
	if (event.locals.user || !/^\/studio(\/|$)/.test(pathname)) return resolve(event);
	const isPage = event.request.method === 'GET' && !event.isDataRequest;
	if (!isPage || pathname === '/studio/upload')
		return new Response('Unauthorized', { status: 401, headers: { 'Cache-Control': 'no-store' } });
	return new Response(null, {
		status: 303,
		headers: { location: `/login?next=${encodeURIComponent(pathname + search)}` }
	});
};

const securityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const h = response.headers;
	h.set('X-Content-Type-Options', 'nosniff');
	h.set('X-Frame-Options', 'DENY');
	h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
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

export const handle = sequence(bodyLimit, redirects, securityHeaders, authentication, studioGuard);
