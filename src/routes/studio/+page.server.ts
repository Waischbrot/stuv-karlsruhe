import { ENTRY_KINDS, type EntryKind } from '#lib/content/entry.ts';
import { listAll } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const param = url.searchParams.get('kind');
	const kind = ENTRY_KINDS.includes(param as EntryKind) ? (param as EntryKind) : undefined;
	return { kind, entries: await listAll(kind) };
};
