import { sql } from 'drizzle-orm';
import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';
import type { Card } from '#lib/content/card.ts';
import type { Variant } from '#lib/content/product.ts';
import { user } from './auth.schema.ts';

export * from './auth.schema.ts';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const entryKind = pgEnum('entry_kind', ['post', 'event', 'page']);

/** Uploaded image, stored as `<UPLOAD_DIR>/<id>.webp`. */
export const media = pgTable('media', {
	id: uuid('id').primaryKey().defaultRandom(),
	width: integer('width').notNull(),
	height: integer('height').notNull(),
	alt: text('alt').notNull().default(''),
	uploadedBy: text('uploaded_by').references(() => user.id, { onDelete: 'set null' }),
	createdAt: createdAt()
});

/** Posts, events and info pages share one table; event fields are null for other kinds. */
export const entry = pgTable(
	'entry',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		kind: entryKind('kind').notNull(),
		slug: text('slug').notNull().unique(),
		title: text('title').notNull(),
		excerpt: text('excerpt').notNull().default(''),
		body: text('body').notNull().default(''),
		card: jsonb('card').$type<Card>().notNull(),
		coverId: uuid('cover_id').references(() => media.id, { onDelete: 'set null' }),
		/** Extra images shown as gallery on the detail page (media ids). */
		gallery: uuid('gallery')
			.array()
			.notNull()
			.default(sql`'{}'::uuid[]`),
		startsAt: timestamp('starts_at', { withTimezone: true }),
		endsAt: timestamp('ends_at', { withTimezone: true }),
		location: text('location').notNull().default(''),
		ticketUrl: text('ticket_url'),
		pinned: boolean('pinned').notNull().default(false),
		/** null = draft */
		publishedAt: timestamp('published_at', { withTimezone: true }),
		authorId: text('author_id').references(() => user.id, { onDelete: 'set null' }),
		createdAt: createdAt(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.notNull()
			.defaultNow()
			.$onUpdate(() => new Date())
	},
	(t) => [
		index('entry_feed_idx').on(t.kind, t.publishedAt),
		index('entry_starts_idx').on(t.startsAt)
	]
);

/** Anonymous Kummerkasten messages. Readable by admins only. */
export const feedback = pgTable('feedback', {
	id: uuid('id').primaryKey().defaultRandom(),
	subject: text('subject').notNull(),
	message: text('message').notNull(),
	contact: text('contact').notNull().default(''),
	createdAt: createdAt()
});

/** One-time invite links. Only the SHA-256 hash of the token is stored. */
export const invite = pgTable('invite', {
	id: uuid('id').primaryKey().defaultRandom(),
	tokenHash: text('token_hash').notNull().unique(),
	email: text('email').notNull(),
	role: text('role').notNull().default('user'),
	expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
	usedAt: timestamp('used_at', { withTimezone: true }),
	createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
	createdAt: createdAt()
});

export type Entry = typeof entry.$inferSelect;
export type Media = typeof media.$inferSelect;
export type Feedback = typeof feedback.$inferSelect;

/** Merch products shown on /merch. Ordering happens via WhatsApp / Instagram DM. */
export const product = pgTable('product', {
	id: uuid('id').primaryKey().defaultRandom(),
	name: text('name').notNull(),
	description: text('description').notNull().default(''),
	/** Price in cents. */
	priceCents: integer('price_cents').notNull(),
	/** Colours with photo, first one is shown by default. */
	variants: jsonb('variants').$type<Variant[]>().notNull().default([]),
	/** Comma separated, e.g. "XS, S, M". */
	sizes: text('sizes').notNull().default(''),
	/** Comma separated, e.g. "Unisex, Women’s Fit". */
	fits: text('fits').notNull().default(''),
	sort: integer('sort').notNull().default(0),
	active: boolean('active').notNull().default(true),
	createdAt: createdAt()
});

/** Weekly Hochschulsport sessions. weekday: 1 = Montag … 7 = Sonntag. */
export const sportSession = pgTable('sport_session', {
	id: uuid('id').primaryKey().defaultRandom(),
	sport: text('sport').notNull(),
	weekday: integer('weekday').notNull(),
	/** "HH:MM" Berlin wall clock. */
	startTime: text('start_time').notNull(),
	endTime: text('end_time').notNull().default(''),
	location: text('location').notNull().default(''),
	note: text('note').notNull().default(''),
	createdAt: createdAt()
});

/** Small key/value store for runtime state (e.g. refreshed Instagram token). */
export const appSetting = pgTable('app_setting', {
	key: text('key').primaryKey(),
	value: text('value').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export type Product = typeof product.$inferSelect;
export type SportSession = typeof sportSession.$inferSelect;
