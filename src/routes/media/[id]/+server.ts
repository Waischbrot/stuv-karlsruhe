import { error } from '@sveltejs/kit';
import { readImage } from '#lib/server/services/media.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const data = await readImage(params.id);
	if (!data) error(404, 'Bild nicht gefunden');
	return new Response(new Uint8Array(data), {
		headers: {
			'Content-Type': 'image/webp',
			'Cache-Control': 'public, max-age=31536000, immutable',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
