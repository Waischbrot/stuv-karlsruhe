import { sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import type { RequestHandler } from './$types';

const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };

/** Liveness + DB check for Docker/uptime monitors. */
export const GET: RequestHandler = async () => {
	try {
		await db.execute(sql`select 1`);
		return new Response('ok', { headers });
	} catch (e) {
		console.error('[healthz]', e instanceof Error ? e.message : e);
		return new Response('db unavailable', { status: 503, headers });
	}
};
