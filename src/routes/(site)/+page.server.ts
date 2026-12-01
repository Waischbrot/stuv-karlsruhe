import { listFeed, listPages, nextEvent } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [event, feed, pages] = await Promise.all([nextEvent(), listFeed(12), listPages()]);
	return { event, feed, pages };
};
