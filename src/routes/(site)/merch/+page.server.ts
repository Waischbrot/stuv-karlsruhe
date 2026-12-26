import { qrSvg } from '#lib/server/qr.ts';
import { listActiveProducts } from '#lib/server/services/products.ts';
import { site } from '#lib/site.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [products, whatsappQr, instagramQr] = await Promise.all([
		listActiveProducts(),
		qrSvg(site.whatsapp.merch),
		qrSvg(site.instagram.dm)
	]);
	return { products, whatsappQr, instagramQr };
};
