import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, ne, or, sql } from 'drizzle-orm';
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
				inArray(entry.kind, kinds),
				includeDrafts ? undefined : isPublished()
			)
		)
		.limit(1);
	return found;
}

/** Everything public, for sitemap.xml. */
export function listPublicPaths() {
	return db
		.select({ kind: entry.kind, slug: entry.slug, updatedAt: entry.updatedAt })
		.from(entry)
		.where(isPublished());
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

/** Free slug for `wanted`: the base itself or the lowest free `base-N`, in one query. */
async function uniqueSlug(wanted: string, ownId?: string): Promise<string> {
	const base = slugify(wanted) || 'beitrag';
	const rows = await db
		.select({ slug: entry.slug })
		.from(entry)
		.where(
			and(
				// slugify() only yields a-z, 0-9 and '-', so no LIKE wildcards to escape.
				or(eq(entry.slug, base), like(entry.slug, `${base}-%`)),
				ownId ? ne(entry.id, ownId) : undefined
			)
		);
	const taken = new Set(rows.map((r) => r.slug));
	for (let i = 1; ; i++) {
		const candidate = i === 1 ? base : `${base}-${i}`;
		if (!taken.has(candidate)) return candidate;
	}
}

/** Postgres unique violation (23505), also when wrapped by drizzle. */
function isUniqueViolation(err: unknown): boolean {
	for (let e = err; e && typeof e === 'object'; e = (e as { cause?: unknown }).cause) {
		if ((e as { code?: unknown }).code === '23505') return true;
	}
	return false;
}

/** Runs `write` with a free slug; retries if a concurrent save took the same slug. */
async function withUniqueSlug<T>(
	wanted: string,
	ownId: string | undefined,
	write: (slug: string) => Promise<T>
): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		const slug = await uniqueSlug(wanted, ownId);
		try {
			return await write(slug);
		} catch (err) {
			if (attempt >= 5 || !isUniqueViolation(err)) throw err;
		}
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
		startsAt: isEvent ? input.startsAt : null,
		endsAt: isEvent ? input.endsAt : null,
		location: isEvent ? input.location : '',
		ticketUrl: isEvent ? input.ticketUrl : null,
		pinned: input.kind !== 'page' && input.pinned,
		publishedAt: input.published ? (current?.publishedAt ?? new Date()) : null
	};
}

export async function createEntry(input: EntryInput, authorId: string) {
	return withUniqueSlug(input.slug || input.title, undefined, async (slug) => {
		const [created] = await db
			.insert(entry)
			.values({ ...toRow(input), slug, authorId })
			.returning();
		return created;
	});
}

export async function updateEntry(id: string, input: EntryInput) {
	const current = await getById(id);
	if (!current) return undefined;
	return withUniqueSlug(input.slug || input.title, id, async (slug) => {
		const [updated] = await db
			.update(entry)
			.set({ ...toRow(input, current), slug })
			.where(eq(entry.id, id))
			.returning();
		return updated;
	});
}

export async function deleteEntry(id: string) {
	await db.delete(entry).where(eq(entry.id, id));
}
