import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { eq } from 'drizzle-orm';
import { INSTAGRAM_TOKEN, UPLOAD_DIR } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import { appSetting } from '#lib/server/db/schema.ts';

/**
 * Latest Instagram posts via the Instagram API (Instagram Login).
 * Images are downloaded and re-encoded on our server, so visitors never
 * contact Meta. Results are cached in memory; the token is refreshed weekly
 * and persisted in `app_setting` (long-lived tokens expire after 60 days).
 */
export type InstagramPost = { id: string; image: string; permalink: string; caption: string };

const API = 'https://graph.instagram.com';
const TTL_MS = 30 * 60 * 1000;
const REFRESH_AFTER_MS = 7 * 86_400_000;
const TOKEN_KEY = 'instagram_token';
const DIR = path.join(UPLOAD_DIR, 'instagram');

const TIMEOUT_MS = 10_000;
/** Only Meta's CDNs, so a tampered API response cannot make us fetch arbitrary hosts. */
const IMAGE_HOSTS = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/;

let cache: { at: number; posts: InstagramPost[] } | null = null;
let inflight: Promise<InstagramPost[]> | null = null;

const get = (url: string) => fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });

async function getToken(): Promise<string | undefined> {
	const [row] = await db.select().from(appSetting).where(eq(appSetting.key, TOKEN_KEY)).limit(1);
	const token = row?.value ?? INSTAGRAM_TOKEN;
	if (!token) return undefined;
	if (!row || Date.now() - row.updatedAt.getTime() > REFRESH_AFTER_MS) {
		const res = await get(
			`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`
		);
		if (res.ok) {
			const { access_token } = (await res.json()) as { access_token: string };
			await db
				.insert(appSetting)
				.values({ key: TOKEN_KEY, value: access_token })
				.onConflictDoUpdate({
					target: appSetting.key,
					set: { value: access_token, updatedAt: new Date() }
				});
			return access_token;
		}
	}
	return token;
}

async function storeImage(id: string, url: string) {
	const file = path.join(DIR, `${id}.webp`);
	if (await stat(file).catch(() => null)) return;
	const { protocol, hostname } = new URL(url);
	if (protocol !== 'https:' || !IMAGE_HOSTS.test(hostname)) {
		throw new Error(`Instagram image ${id}: host ${hostname} not allowed`);
	}
	const res = await get(url);
	if (!res.ok) throw new Error(`Instagram image ${id}: ${res.status}`);
	const data = await sharp(Buffer.from(await res.arrayBuffer()), { limitInputPixels: 50_000_000 })
		.resize(800, 800, { fit: 'cover' })
		.webp({ quality: 75 })
		.toBuffer();
	await mkdir(DIR, { recursive: true });
	await writeFile(file, data);
}

type ApiMedia = {
	id: string;
	caption?: string;
	media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
	media_url?: string;
	thumbnail_url?: string;
	permalink: string;
	timestamp: string;
};

export async function latestInstagram(limit = 8): Promise<InstagramPost[]> {
	if (cache && Date.now() - cache.at < TTL_MS) return cache.posts.slice(0, limit);
	// Concurrent requests share one refresh instead of each hitting the API.
	inflight ??= refresh().finally(() => (inflight = null));
	return (await inflight).slice(0, limit);
}

async function refresh(): Promise<InstagramPost[]> {
	try {
		const token = await getToken();
		if (!token) return [];
		const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
		const res = await get(`${API}/me/media?fields=${fields}&limit=12&access_token=${token}`);
		if (!res.ok) throw new Error(`Instagram API ${res.status}`);
		const { data } = (await res.json()) as { data: ApiMedia[] };
		const candidates = data.flatMap((m) => {
			const image = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
			return image && /^\d+$/.test(m.id) ? [{ m, image }] : [];
		});
		const stored = await Promise.allSettled(candidates.map((c) => storeImage(c.m.id, c.image)));
		const posts: InstagramPost[] = [];
		stored.forEach((r, i) => {
			const { m } = candidates[i];
			if (r.status === 'rejected') {
				console.error('[instagram]', r.reason instanceof Error ? r.reason.message : r.reason);
				return;
			}
			posts.push({
				id: m.id,
				image: `/ig/${m.id}`,
				permalink: m.permalink,
				caption: m.caption ?? ''
			});
		});
		cache = { at: Date.now(), posts };
	} catch (e) {
		console.error('[instagram]', e instanceof Error ? e.message : e);
		cache = { at: Date.now(), posts: cache?.posts ?? [] }; // back off, keep stale posts
	}
	return cache.posts;
}

export async function readInstagramImage(id: string): Promise<Buffer | undefined> {
	if (!/^\d+$/.test(id)) return undefined;
	return readFile(path.join(DIR, `${id}.webp`)).catch(() => undefined);
}
