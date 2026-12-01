import { qrSvg } from '#lib/server/qr.ts';
import { listActive } from '#lib/server/services/products.ts';
import { site } from '#lib/site.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [products, whatsappQr, instagramQr] = await Promise.all([
		listActive(),
		qrSvg(site.whatsapp.merch),
		qrSvg(site.instagram.dm)
	]);
	return { products, whatsappQr, instagramQr };
};
