import { qrSvg } from '#lib/server/qr.ts';
import { listSports } from '#lib/server/services/sport.ts';
import { site } from '#lib/site.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [sports, qr] = await Promise.all([
		listSports({ activeOnly: true }),
		qrSvg(site.whatsapp.sport)
	]);
	return { sports, qr };
};
