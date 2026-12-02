import { error } from '@sveltejs/kit';
import sharp from 'sharp';
import { readImage } from '#lib/server/services/media.ts';
import type { RequestHandler } from './$types';

/** 1200×630 JPEG for link previews (WhatsApp, Discord, Google). WebP is not shown everywhere. */
export const GET: RequestHandler = async ({ params }) => {
	const data = await readImage(params.id);
	if (!data) error(404, 'Bild nicht gefunden');
	const jpg = await sharp(data)
		.resize(1200, 630, { fit: 'cover', position: 'attention' })
		.jpeg({ quality: 82, mozjpeg: true })
		.toBuffer();
	return new Response(new Uint8Array(jpg), {
		headers: {
			'Content-Type': 'image/jpeg',
			'Cache-Control': 'public, max-age=31536000, immutable',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
