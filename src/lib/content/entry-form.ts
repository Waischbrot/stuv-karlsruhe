import { cardSchema, type Card } from './card.ts';
import type { EntryKind } from './entry.ts';
import { toBerlinLocal } from './time.ts';

/** Shape of the editor form (strings for inputs). Converted to EntryInput via entryInputSchema. */
export type EntryFormValues = {
	kind: EntryKind;
	title: string;
	slug: string;
	excerpt: string;
	body: string;
	card: Card;
	coverId: string | null;
	gallery: string[];
	startsAt: string;
	endsAt: string;
	location: string;
	ticketUrl: string;
	pinned: boolean;
	published: boolean;
};

export function emptyForm(kind: EntryKind): EntryFormValues {
	return {
		kind,
		title: '',
		slug: '',
		excerpt: '',
		body: '',
		card: cardSchema.parse({ tone: kind === 'event' ? 'red' : 'paper' }),
		coverId: null,
		gallery: [],
		startsAt: '',
		endsAt: '',
		location: '',
		ticketUrl: '',
		pinned: false,
		published: kind !== 'page'
	};
}

type EntryLike = Omit<
	EntryFormValues,
	'startsAt' | 'endsAt' | 'ticketUrl' | 'pinned' | 'published'
> & {
	startsAt: Date | null;
	endsAt: Date | null;
	ticketUrl: string | null;
	pinned: boolean;
	publishedAt: Date | null;
};

export function toForm(e: EntryLike): EntryFormValues {
	return {
		kind: e.kind,
		title: e.title,
		slug: e.slug,
		excerpt: e.excerpt,
		body: e.body,
		card: e.card,
		coverId: e.coverId,
		gallery: e.gallery,
		startsAt: e.startsAt ? toBerlinLocal(e.startsAt) : '',
		endsAt: e.endsAt ? toBerlinLocal(e.endsAt) : '',
		location: e.location,
		ticketUrl: e.ticketUrl ?? '',
		pinned: e.pinned,
		published: Boolean(e.publishedAt)
	};
}

/** The editor submits its whole state as one JSON field – no fragile field-by-field parsing. */
export const FORM_FIELD = 'entry';
