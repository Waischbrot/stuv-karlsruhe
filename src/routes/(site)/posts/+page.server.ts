import { listFeed } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({ feed: await listFeed(60) });
