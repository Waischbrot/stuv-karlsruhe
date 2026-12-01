import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { eq } from 'drizzle-orm';
import { INSTAGRAM_MOCK, INSTAGRAM_TOKEN, UPLOAD_DIR } from '$app/env/private';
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

let cache: { at: number; posts: InstagramPost[] } | null = null;

async function getToken(): Promise<string | undefined> {
	const [row] = await db.select().from(appSetting).where(eq(appSetting.key, TOKEN_KEY)).limit(1);
	const token = row?.value ?? INSTAGRAM_TOKEN;
	if (!token) return undefined;
	if (!row || Date.now() - row.updatedAt.getTime() > REFRESH_AFTER_MS) {
		const res = await fetch(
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
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Instagram image ${id}: ${res.status}`);
	const data = await sharp(Buffer.from(await res.arrayBuffer()))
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
	try {
		const token = await getToken();
		if (!token) return INSTAGRAM_MOCK ? mockPosts(limit) : [];
		const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
		const res = await fetch(`${API}/me/media?fields=${fields}&limit=12&access_token=${token}`);
		if (!res.ok) throw new Error(`Instagram API ${res.status}`);
		const { data } = (await res.json()) as { data: ApiMedia[] };
		const posts: InstagramPost[] = [];
		for (const m of data) {
			const image = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
			if (!image || !/^\d+$/.test(m.id)) continue;
			await storeImage(m.id, image);
			posts.push({
				id: m.id,
				image: `/ig/${m.id}`,
				permalink: m.permalink,
				caption: m.caption ?? ''
			});
		}
		cache = { at: Date.now(), posts };
	} catch (e) {
		console.error('[instagram]', e instanceof Error ? e.message : e);
		cache = { at: Date.now(), posts: cache?.posts ?? [] }; // back off, keep stale posts
	}
	return cache.posts.slice(0, limit);
}

export async function readInstagramImage(id: string): Promise<Buffer | undefined> {
	if (!/^\d+$/.test(id)) return undefined;
	return readFile(path.join(DIR, `${id}.webp`)).catch(() => undefined);
}

/** Local preview (INSTAGRAM_MOCK=true): images already in the cache folder, linking to the profile. */
async function mockPosts(limit: number): Promise<InstagramPost[]> {
	const files = await readdir(DIR).catch(() => [] as string[]);
	return files
		.filter((f) => /^\d+\.webp$/.test(f))
		.sort()
		.slice(0, limit)
		.map((f) => {
			const id = f.replace('.webp', '');
			return {
				id,
				image: `/ig/${id}`,
				permalink: 'https://www.instagram.com/stuv.karlsruhe.dhbw/',
				caption: ''
			};
		});
}
