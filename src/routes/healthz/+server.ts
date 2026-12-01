import { sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import type { RequestHandler } from './$types';

/** Liveness + DB check for Docker/uptime monitors. */
export const GET: RequestHandler = async () => {
	await db.execute(sql`select 1`);
	return new Response('ok', { headers: { 'Cache-Control': 'no-store' } });
};
