import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { eq } from 'drizzle-orm';
import { UPLOAD_DIR } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import { media } from '#lib/server/db/schema.ts';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 2000;
const UUID = /^[0-9a-f-]{36}$/;

const fileFor = (id: string) => path.join(UPLOAD_DIR, `${id}.webp`);

/**
 * Re-encodes every upload to WebP: bounds size, strips EXIF/GPS metadata,
 * and guarantees we never serve user-supplied bytes as-is.
 */
export async function saveImage(file: File, alt: string, userId: string) {
	if (file.size > MAX_UPLOAD_BYTES) throw new Error('Bild ist größer als 15 MB');
	const input = Buffer.from(await file.arrayBuffer());
	const { data, info } = await sharp(input, { limitInputPixels: 50_000_000 })
		.rotate()
		.resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 82 })
		.toBuffer({ resolveWithObject: true })
		.catch(() => {
			throw new Error('Datei ist kein gültiges Bild');
		});

	const [row] = await db
		.insert(media)
		.values({ width: info.width, height: info.height, alt: alt.slice(0, 200), uploadedBy: userId })
		.returning();
	await mkdir(UPLOAD_DIR, { recursive: true });
	await writeFile(fileFor(row.id), data);
	return row;
}

export async function readImage(id: string): Promise<Buffer | undefined> {
	if (!UUID.test(id)) return undefined;
	return readFile(fileFor(id)).catch(() => undefined);
}

/**
 * 1200×630 JPEG for link previews (WhatsApp, Discord, Google). Built once per image
 * and kept next to the original, so crawlers cannot make the server re-encode endlessly.
 */
export async function readPreviewImage(id: string): Promise<Buffer | undefined> {
	if (!UUID.test(id)) return undefined;
	const cached = path.join(UPLOAD_DIR, `${id}.og.jpg`);
	const hit = await readFile(cached).catch(() => undefined);
	if (hit) return hit;
	const source = await readImage(id);
	if (!source) return undefined;
	const jpg = await sharp(source)
		.resize(1200, 630, { fit: 'cover', position: 'attention' })
		.jpeg({ quality: 82, mozjpeg: true })
		.toBuffer();
	await writeFile(cached, jpg);
	return jpg;
}

export function listMedia() {
	return db.select().from(media).orderBy(media.createdAt);
}

export async function deleteImage(id: string) {
	await db.delete(media).where(eq(media.id, id));
	await rm(fileFor(id), { force: true });
	await rm(path.join(UPLOAD_DIR, `${id}.og.jpg`), { force: true });
}
