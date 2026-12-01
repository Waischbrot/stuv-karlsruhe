import { TZ } from '#lib/content/time.ts';
import { isoWeekday } from '#lib/content/weekdays.ts';
import { listSportSessions } from '#lib/server/services/sport.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	sessions: await listSportSessions(),
	today: isoWeekday(new Date(), TZ)
});
