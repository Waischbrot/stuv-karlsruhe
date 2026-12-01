import { error, redirect } from '@sveltejs/kit';

/** Use in studio loads/actions. Returns the user or redirects to the login. */
export function requireUser(locals: App.Locals, url?: URL) {
	if (!locals.user) {
		const next = url ? `?next=${encodeURIComponent(url.pathname)}` : '';
		redirect(303, `/login${next}`);
	}
	return locals.user;
}

export function requireAdmin(locals: App.Locals) {
	const user = requireUser(locals);
	if (user.role !== 'admin') error(403, 'Nur für Admins');
	return user;
}
