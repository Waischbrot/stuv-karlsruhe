import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { eq, like, or, sql } from 'drizzle-orm';
import { UPLOAD_DIR } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import { entry, media, product } from '#lib/server/db/schema.ts';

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
	const { data, info } = await sharp(input, { limitInputPixels: 25_000_000 })
		.rotate()
		.resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 82 })
		.toBuffer({ resolveWithObject: true })
		.catch(() => {
			throw new Error('Datei ist kein gültiges Bild');
		});

	// File first, then the row: a failed write never leaves a row pointing at nothing.
	const id = crypto.randomUUID();
	await mkdir(UPLOAD_DIR, { recursive: true });
	await writeFile(fileFor(id), data);
	try {
		const [row] = await db
			.insert(media)
			.values({
				id,
				width: info.width,
				height: info.height,
				alt: alt.slice(0, 200),
				uploadedBy: userId
			})
			.returning();
		return row;
	} catch (e) {
		await rm(fileFor(id), { force: true });
		throw e;
	}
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

export const RESIZE_WIDTHS = [400, 800, 1200] as const;
export type ResizeWidth = (typeof RESIZE_WIDTHS)[number];
const resizedFor = (id: string, w: number) => path.join(UPLOAD_DIR, `${id}.w${w}.webp`);

/** Smaller WebP for srcset. Built once per width and kept next to the original. */
export async function readResizedImage(id: string, w: ResizeWidth): Promise<Buffer | undefined> {
	if (!UUID.test(id)) return undefined;
	const cached = resizedFor(id, w);
	const hit = await readFile(cached).catch(() => undefined);
	if (hit) return hit;
	const source = await readImage(id);
	if (!source) return undefined;
	const out = await sharp(source)
		.resize({ width: w, withoutEnlargement: true })
		.webp({ quality: 80 })
		.toBuffer();
	await writeFile(cached, out);
	return out;
}

export async function deleteImage(id: string) {
	await db.delete(media).where(eq(media.id, id));
	await rm(fileFor(id), { force: true });
	await rm(path.join(UPLOAD_DIR, `${id}.og.jpg`), { force: true });
	for (const w of RESIZE_WIDTHS) await rm(resizedFor(id, w), { force: true });
}

const MEDIA_REF = /\/media\/([0-9a-f-]{36})/g;

/** Upload ids referenced in a text (markdown body, variant image paths). */
export function mediaIdsIn(text: string): string[] {
	return [...text.matchAll(MEDIA_REF)].map((m) => m[1]);
}

/** True if an entry cover, an entry body or a product variant still points at the upload. */
async function isReferenced(id: string): Promise<boolean> {
	const path = `%/media/${id}%`;
	const [usedByEntry] = await db
		.select({ id: entry.id })
		.from(entry)
		.where(or(eq(entry.coverId, id), like(entry.body, path)))
		.limit(1);
	if (usedByEntry) return true;
	const [usedByProduct] = await db
		.select({ id: product.id })
		.from(product)
		.where(like(sql`${product.variants}::text`, path))
		.limit(1);
	return Boolean(usedByProduct);
}

/**
 * Deletes uploads (file + row) that are no longer used anywhere. Call with the ids an
 * entry or product referenced before it was changed or deleted.
 */
export async function pruneImages(ids: Iterable<string>) {
	for (const id of new Set(ids)) {
		if (!UUID.test(id) || (await isReferenced(id))) continue;
		await deleteImage(id);
	}
}
