import { listFeed, listPages, nextEvent } from '#lib/server/services/entries.ts';
import { nav } from '#lib/site.ts';
import { latestInstagram } from '#lib/server/services/instagram.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [event, feed, pages] = await Promise.all([nextEvent(), listFeed(7), listPages()]);
	// Not awaited: streamed to the page so a slow Instagram API never blocks rendering.
	const instagram = latestInstagram(8);
	return {
		event,
		feed: feed.filter((e) => e.id !== event?.id),
		extraPages: pages.filter((p) => !nav.some((item) => item.href === `/${p.slug}`)),
		instagram
	};
};
