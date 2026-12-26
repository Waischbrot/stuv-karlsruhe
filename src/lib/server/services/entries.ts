import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, ne, or, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { entry, type Entry } from '#lib/server/db/schema.ts';
import type { EntryInput, EntryKind } from '#lib/content/entry.ts';
import { slugify } from '#lib/content/slug.ts';
import { mediaIdsIn, pruneImages } from '#lib/server/services/media.ts';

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

/**
 * Top-level paths of the app (routes, static folders). Pages live at `/<slug>`, so an
 * entry must never get one of these, or the route would shadow the page.
 */
const RESERVED_SLUGS = new Set([
	'posts',
	'merch',
	'hochschulsport',
	'kummerkasten',
	'links',
	'impressum',
	'datenschutz',
	'studio',
	'login',
	'logout',
	'einladung',
	'media',
	'ig',
	'healthz',
	'sitemap-xml',
	'robots-txt',
	'kalender',
	'kalender-ics',
	'api',
	'img',
	'docs',
	'favicon'
]);

/** Seeded info pages the site navigation links to. Their address and kind stay fixed. */
const NAV_PAGE_SLUGS = new Set(['ueber-uns', 'ada', 'studi-guide']);

export const isNavPage = (e: Pick<Entry, 'kind' | 'slug'>) =>
	e.kind === 'page' && NAV_PAGE_SLUGS.has(e.slug);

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
		if (i === 1 && RESERVED_SLUGS.has(base)) continue;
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

/** Uploads an entry points at: the cover and every image in the body. */
const imagesOf = (e: Pick<Entry, 'coverId' | 'body'>) => [
	...(e.coverId ? [e.coverId] : []),
	...mediaIdsIn(e.body)
];

export async function updateEntry(id: string, input: EntryInput) {
	const current = await getById(id);
	if (!current) return undefined;
	const write = async (slug: string, kind = input.kind) => {
		const [updated] = await db
			.update(entry)
			.set({ ...toRow({ ...input, kind }, current), slug })
			.where(eq(entry.id, id))
			.returning();
		return updated;
	};
	const updated = isNavPage(current)
		? await write(current.slug, 'page')
		: await withUniqueSlug(input.slug || input.title, id, (slug) => write(slug));
	const kept = new Set(imagesOf(updated));
	await pruneImages(imagesOf(current).filter((m) => !kept.has(m)));
	return updated;
}

/** Deletes the entry and its uploads. Returns false for nav pages, which stay. */
export async function deleteEntry(id: string): Promise<boolean> {
	const current = await getById(id);
	if (!current) return true;
	if (isNavPage(current)) return false;
	await db.delete(entry).where(eq(entry.id, id));
	await pruneImages(imagesOf(current));
	return true;
}
