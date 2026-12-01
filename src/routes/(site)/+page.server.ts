import { slugify } from '#lib/content/slug.ts';
import { getBySlug, listFeed, listPages, nextEvent } from '#lib/server/services/entries.ts';
import { latestInstagram } from '#lib/server/services/instagram.ts';
import type { PageServerLoad } from './$types';

/** Topics for the home Studi-Guide section: the guide page's "## " headings with their anchors. */
async function guideTopics() {
	const guide = await getBySlug('studi-guide', ['page']);
	if (!guide) return [];
	return [...guide.body.matchAll(/^## (.+)$/gm)].map(([, title]) => ({
		title: title.trim(),
		href: `/studi-guide#${slugify(title)}`
	}));
}

export const load: PageServerLoad = async () => {
	const [event, feed, pages, guide] = await Promise.all([
		nextEvent(),
		listFeed(7),
		listPages(),
		guideTopics()
	]);
	// Not awaited: streamed to the page so a slow Instagram API never blocks rendering.
	const instagram = latestInstagram(8);
	return {
		event,
		feed: feed.filter((e) => e.id !== event?.id),
		pages: pages.filter((p) => p.slug !== 'studi-guide'),
		guide,
		instagram
	};
};
