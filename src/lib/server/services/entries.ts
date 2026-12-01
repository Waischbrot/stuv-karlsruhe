import { and, asc, desc, eq, gte, isNotNull, lt, lte, ne, or, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { entry, type Entry } from '#lib/server/db/schema.ts';
import type { EntryInput, EntryKind } from '#lib/content/entry.ts';
import { slugify } from '#lib/content/slug.ts';

const isPublished = () => and(isNotNull(entry.publishedAt), lte(entry.publishedAt, new Date()));
/** An event counts as upcoming until it ends (or 6h after start if no end is set). */
const eventEnd = sql`coalesce(${entry.endsAt}, ${entry.startsAt} + interval '6 hours')`;

/** Home/feed: published posts and events, pinned first, newest first. */
export function listFeed(limit = 24) {
	return db
		.select()
		.from(entry)
		.where(and(ne(entry.kind, 'page'), isPublished()))
		.orderBy(desc(entry.pinned), desc(entry.publishedAt))
		.limit(limit);
}

export async function nextEvent(): Promise<Entry | undefined> {
	const [next] = await listUpcomingEvents(1);
	return next;
}

export function listUpcomingEvents(limit = 50) {
	return db
		.select()
		.from(entry)
		.where(and(eq(entry.kind, 'event'), isPublished(), gte(eventEnd, sql`now()`)))
		.orderBy(asc(entry.startsAt))
		.limit(limit);
}

export function listPastEvents(limit = 12) {
	return db
		.select()
		.from(entry)
		.where(and(eq(entry.kind, 'event'), isPublished(), lt(eventEnd, sql`now()`)))
		.orderBy(desc(entry.startsAt))
		.limit(limit);
}

export function listPages() {
	return db
		.select({ slug: entry.slug, title: entry.title, excerpt: entry.excerpt, card: entry.card })
		.from(entry)
		.where(and(eq(entry.kind, 'page'), isPublished()))
		.orderBy(asc(entry.title));
}

/** Public lookup. Drafts are only returned when `includeDrafts` (logged-in editors). */
export async function getBySlug(slug: string, kinds: EntryKind[], includeDrafts = false) {
	const [found] = await db
		.select()
		.from(entry)
		.where(
			and(
				eq(entry.slug, slug),
				or(...kinds.map((k) => eq(entry.kind, k))),
				includeDrafts ? undefined : isPublished()
			)
		)
		.limit(1);
	return found;
}

// --- Studio -----------------------------------------------------------------

export function listAll(kind?: EntryKind) {
	return db
		.select()
		.from(entry)
		.where(kind ? eq(entry.kind, kind) : undefined)
		.orderBy(desc(entry.updatedAt));
}

export async function getById(id: string) {
	const [found] = await db.select().from(entry).where(eq(entry.id, id)).limit(1);
	return found;
}

async function uniqueSlug(wanted: string, ownId?: string): Promise<string> {
	const base = slugify(wanted) || 'beitrag';
	for (let i = 1; ; i++) {
		const candidate = i === 1 ? base : `${base}-${i}`;
		const [clash] = await db
			.select({ id: entry.id })
			.from(entry)
			.where(and(eq(entry.slug, candidate), ownId ? ne(entry.id, ownId) : undefined))
			.limit(1);
		if (!clash) return candidate;
	}
}

function toRow(input: EntryInput, current?: Entry) {
	const isEvent = input.kind === 'event';
	return {
		kind: input.kind,
		title: input.title,
		excerpt: input.excerpt,
		body: input.body,
		card: input.card,
		coverId: input.coverId,
		gallery: input.gallery,
		startsAt: isEvent ? input.startsAt : null,
		endsAt: isEvent ? input.endsAt : null,
		location: isEvent ? input.location : '',
		ticketUrl: isEvent ? input.ticketUrl : null,
		pinned: input.kind !== 'page' && input.pinned,
		publishedAt: input.published ? (current?.publishedAt ?? new Date()) : null
	};
}

export async function createEntry(input: EntryInput, authorId: string) {
	const slug = await uniqueSlug(input.slug || input.title);
	const [created] = await db
		.insert(entry)
		.values({ ...toRow(input), slug, authorId })
		.returning();
	return created;
}

export async function updateEntry(id: string, input: EntryInput) {
	const current = await getById(id);
	if (!current) return undefined;
	const slug = await uniqueSlug(input.slug || input.title, id);
	const [updated] = await db
		.update(entry)
		.set({ ...toRow(input, current), slug })
		.where(eq(entry.id, id))
		.returning();
	return updated;
}

export async function deleteEntry(id: string) {
	await db.delete(entry).where(eq(entry.id, id));
}
