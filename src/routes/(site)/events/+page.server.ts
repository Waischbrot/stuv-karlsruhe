import { listPastEvents, listUpcomingEvents } from '#lib/server/services/entries.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [upcoming, past] = await Promise.all([listUpcomingEvents(), listPastEvents()]);
	return { upcoming, past };
};
