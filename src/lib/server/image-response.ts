export const IMMUTABLE = 'public, max-age=31536000, immutable';

/** Binary image response with the headers every image route needs. */
export function imageResponse(data: Buffer, type: string, cache: string = IMMUTABLE) {
	return new Response(new Uint8Array(data), {
		headers: {
			'Content-Type': type,
			'Cache-Control': cache,
			'X-Content-Type-Options': 'nosniff'
		}
	});
}
