import { describe, expect, it } from 'vitest';
import { cardSchema } from './card.ts';
import { cardShowsTitle, headlineSize } from './card-layout.ts';
import { toIcs } from './ics.ts';

describe('headlineSize', () => {
	it('shrinks long text', () => {
		expect(headlineSize('Party', 'bigtype')).toBeGreaterThan(
			headlineSize('Die große Glühweinparty vor dem Haupteingang', 'bigtype')
		);
	});
	it('keeps one long word inside the card', () => {
		const word = 'JDRTZTFUZGIUHOZUT';
		// longest word × glyph width must fit the 84cqw text area
		expect(headlineSize(word, 'bigtype') * word.length * 0.52).toBeLessThanOrEqual(84.001);
	});
});

describe('cardShowsTitle', () => {
	const card = cardSchema.parse({});
	it('is true when the card prints the title', () => {
		expect(cardShowsTitle(card, 'Glühweinparty')).toBe(true);
	});
	it('is false for own text, quotes and bare photos', () => {
		expect(cardShowsTitle({ ...card, headline: 'Kommt alle' }, 'Glühweinparty')).toBe(false);
		expect(cardShowsTitle({ ...card, template: 'quote' }, 'Glühweinparty')).toBe(false);
		expect(cardShowsTitle({ ...card, template: 'photo', overlay: false }, 'X')).toBe(false);
	});
});

describe('toIcs', () => {
	const ics = toIcs(
		{
			slug: 'gluehwein',
			title: 'Glühwein; Party, 2026',
			excerpt: 'Warm\nund lecker',
			location: 'Campus',
			startsAt: new Date('2026-12-10T17:00:00Z'),
			endsAt: null,
			updatedAt: new Date('2026-12-01T10:00:00Z')
		},
		'https://stuv-karlsruhe.de'
	);
	it('writes a valid event with CRLF lines', () => {
		expect(ics).toContain('BEGIN:VEVENT\r\n');
		expect(ics).toContain('DTSTART:20261210T170000Z');
		expect(ics).toContain('DTEND:20261210T200000Z');
	});
	it('escapes separators and newlines', () => {
		expect(ics).toContain(String.raw`SUMMARY:Glühwein\; Party\, 2026`);
		expect(ics).toContain('Warm\\nund lecker');
	});
});
