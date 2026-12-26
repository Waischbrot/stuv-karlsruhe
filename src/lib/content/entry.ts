import { z } from 'zod';
import { cardSchema } from './card.ts';
import { parseBerlinLocal } from './time.ts';

export const ENTRY_KINDS = ['post', 'event', 'page'] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

/** `?kind=` query value → EntryKind, or undefined if missing/unknown. */
export function parseKind(value: string | null | undefined): EntryKind | undefined {
	return ENTRY_KINDS.find((k) => k === value);
}

export const KIND_LABELS: Record<EntryKind, string> = {
	post: 'Post',
	event: 'Event',
	page: 'Infoseite'
};

const optionalDate = z
	.string()
	.trim()
	.optional()
	.transform((v, ctx) => {
		if (!v) return null;
		const d = parseBerlinLocal(v);
		if (!d) {
			ctx.addIssue({ code: 'custom', message: 'Ungültiges Datum' });
			return z.NEVER;
		}
		return d;
	});

const optionalHttpUrl = z
	.string()
	.trim()
	.optional()
	.refine((v) => !v || /^https:\/\//.test(v), 'Link muss mit https:// beginnen')
	.transform((v) => v || null);

/** Editor form input → validated entry fields. Shared by client (hints) and server (authority). */
export const entryInputSchema = z
	.object({
		kind: z.enum(ENTRY_KINDS),
		title: z.string().trim().min(2, 'Titel fehlt').max(120),
		slug: z
			.string()
			.trim()
			.max(80)
			.regex(/^[a-z0-9-]*$/, 'Nur a–z, 0–9 und Bindestriche'),
		excerpt: z.string().trim().max(200).default(''),
		body: z.string().max(50_000).default(''),
		card: cardSchema,
		coverId: z.uuid().nullable().default(null),
		startsAt: optionalDate,
		endsAt: optionalDate,
		location: z.string().trim().max(120).default(''),
		ticketUrl: optionalHttpUrl,
		pinned: z.boolean().default(false),
		published: z.boolean().default(false)
	})
	.superRefine((e, ctx) => {
		if (e.kind === 'event' && !e.startsAt) {
			ctx.addIssue({ code: 'custom', path: ['startsAt'], message: 'Events brauchen einen Start' });
		}
		if (e.startsAt && e.endsAt && e.endsAt < e.startsAt) {
			ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'Ende liegt vor dem Start' });
		}
	});

export type EntryInput = z.infer<typeof entryInputSchema>;
