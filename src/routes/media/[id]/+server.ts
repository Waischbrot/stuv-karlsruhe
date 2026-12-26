import { error } from '@sveltejs/kit';
import { imageResponse } from '#lib/server/image-response.ts';
import {
	readImage,
	readResizedImage,
	RESIZE_WIDTHS,
	type ResizeWidth
} from '#lib/server/services/media.ts';
import type { RequestHandler } from './$types';

/** Original WebP, or with `?w=400|800|1200` a smaller copy for srcset. */
export const GET: RequestHandler = async ({ params, url }) => {
	const w = url.searchParams.get('w');
	let data: Buffer | undefined;
	if (w === null) data = await readImage(params.id);
	else {
		const width = Number(w) as ResizeWidth;
		if (!RESIZE_WIDTHS.includes(width)) error(400, 'Ungültige Breite');
		data = await readResizedImage(params.id, width);
	}
	if (!data) error(404, 'Bild nicht gefunden');
	return imageResponse(data, 'image/webp');
};
