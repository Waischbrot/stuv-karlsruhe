import { error } from '@sveltejs/kit';
import { imageResponse } from '#lib/server/image-response.ts';
import { readInstagramImage } from '#lib/server/services/instagram.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const data = await readInstagramImage(params.id);
	if (!data) error(404, 'Bild nicht gefunden');
	return imageResponse(data, 'image/webp', 'public, max-age=86400');
};
