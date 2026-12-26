import { error } from '@sveltejs/kit';
import { imageResponse } from '#lib/server/image-response.ts';
import { readPreviewImage } from '#lib/server/services/media.ts';
import type { RequestHandler } from './$types';

/** Link preview image (JPEG, 1200×630). WebP is not shown by every app. */
export const GET: RequestHandler = async ({ params }) => {
	const jpg = await readPreviewImage(params.id);
	if (!jpg) error(404, 'Bild nicht gefunden');
	return imageResponse(jpg, 'image/jpeg');
};
