import { parseKind } from '#lib/content/entry.ts';
import { requireUser } from '#lib/server/guard.ts';
import { listAll } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireUser(locals, url);
	const kind = parseKind(url.searchParams.get('kind'));
	return { kind, entries: await listAll(kind) };
};
