// Display helpers for post cards. Kept free of zod so public pages stay small.
import type { Card, CardTemplate } from './card.ts';

/** What a list (feed, home, "Mehr News") needs to show one post or event. */
export type FeedEntry = {
	slug: string;
	title: string;
	kind: string;
	card: Partial<Card>;
	coverId: string | null;
	startsAt: Date | null;
	publishedAt: Date | null;
};

/** Cards stored before a field existed get its default (old rows have no `focus`/`overlay`). */
export const withCardDefaults = (card: Partial<Card>): Card => ({
	template: 'bigtype',
	tone: 'red',
	headline: '',
	caption: '',
	items: [],
	focus: { x: 50, y: 50 },
	overlay: true,
	...card
});

/** Text the card actually shows: own headline or the entry title. */
export const cardHeadline = (card: Card, title: string) => card.headline || title;

/** True if the card already prints the entry title, so lists need not repeat it. */
export const cardShowsTitle = (card: Card, title: string) => {
	if (card.template === 'photo' && card.overlay === false) return false;
	if (card.template === 'quote') return false;
	return cardHeadline(card, title).trim().toLowerCase() === title.trim().toLowerCase();
};

/**
 * Headline font size in `cqw` (percent of card width), so text always fits the card:
 * long texts get smaller, and the longest word never runs past the edge.
 * Width factors are the average glyph width per font in em, measured roughly.
 */
export function headlineSize(text: string, template: CardTemplate): number {
	const length = text.length;
	const longestWord = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
	const usable = 84; // card width minus padding, in cqw
	const fit = (steps: [number, number][], widthFactor: number) => {
		const byLength = steps.find(([max]) => length <= max)?.[1] ?? steps.at(-1)![1];
		return Math.max(4.5, Math.min(byLength, usable / (longestWord * widthFactor)));
	};
	switch (template) {
		case 'quote':
			return fit(
				[
					[30, 11],
					[60, 9],
					[90, 7.5],
					[999, 6.5]
				],
				0.46
			);
		case 'list':
			return fit(
				[
					[20, 9],
					[40, 7.5],
					[999, 6.5]
				],
				0.6
			);
		default:
			return fit(
				[
					[12, 15],
					[24, 13],
					[40, 11],
					[70, 9],
					[999, 7.5]
				],
				0.52
			);
	}
}
