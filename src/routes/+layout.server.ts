import { publicOrigin } from '#lib/server/origin.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, url }) => ({
	user: locals.user ? { name: locals.user.name, role: locals.user.role } : null,
	origin: publicOrigin(url)
});
