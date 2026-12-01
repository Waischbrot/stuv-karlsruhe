import { site } from '#lib/site.ts';
import { TZ } from '#lib/content/time.ts';
import { isoWeekday } from '#lib/content/weekdays.ts';
import { qrSvg } from '#lib/server/qr.ts';
import { listSportSessions } from '#lib/server/services/sport.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [sessions, qr] = await Promise.all([listSportSessions(), qrSvg(site.whatsapp.sport)]);
	return {
		sessions,
		qr,
		today: isoWeekday(new Date(), TZ),
		sports: [...new Set(sessions.map((s) => s.sport))].sort((a, b) => a.localeCompare(b, 'de'))
	};
};
