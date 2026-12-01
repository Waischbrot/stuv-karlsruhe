import { db } from '#lib/server/db/index.ts';
import { entry } from '#lib/server/db/schema.ts';
import { cardSchema, CARD_TONES, type CardTone } from '#lib/content/card.ts';
import { parseSeed } from './parse.ts';

const files = import.meta.glob('./pages/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

/** Inserts the initial info pages once, on a fresh database. Editors own them afterwards. */
export async function seedPages() {
	const [existing] = await db.select({ id: entry.id }).from(entry).limit(1);
	if (existing) return;

	const rows = Object.entries(files).map(([file, raw]) => {
		const { meta, body } = parseSeed(raw);
		const tone = (CARD_TONES as readonly string[]).includes(meta.tone)
			? (meta.tone as CardTone)
			: 'paper';
		return {
			kind: 'page' as const,
			slug: file.replace(/^.*\/|\.md$/g, ''),
			title: meta.title,
			excerpt: meta.excerpt ?? '',
			body,
			card: cardSchema.parse({ tone }),
			publishedAt: new Date()
		};
	});
	if (rows.length) await db.insert(entry).values(rows);
	console.info(`[seed] inserted ${rows.length} info pages`);
}
