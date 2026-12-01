import { describe, expect, it } from 'vitest';
import { slugify } from './slug.ts';
import { parseBerlinLocal, toBerlinLocal } from './time.ts';
import { entryInputSchema } from './entry.ts';

describe('slugify', () => {
	it('transliterates umlauts and strips punctuation', () => {
		expect(slugify('Ersti-Party 2026: Über den Wolken!')).toBe('ersti-party-2026-ueber-den-wolken');
		expect(slugify('  Straße & Café ')).toBe('strasse-cafe');
	});
	it('caps length without trailing dash', () => {
		expect(slugify('a'.repeat(79) + ' b').length).toBeLessThanOrEqual(80);
		expect(slugify('a'.repeat(79) + ' b')).not.toMatch(/-$/);
	});
});

describe('Berlin time', () => {
	it('parses winter (CET) and summer (CEST) wall clock', () => {
		expect(parseBerlinLocal('2026-12-12T20:00')?.toISOString()).toBe('2026-12-12T19:00:00.000Z');
		expect(parseBerlinLocal('2026-07-01T20:00')?.toISOString()).toBe('2026-07-01T18:00:00.000Z');
	});
	it('round-trips', () => {
		for (const v of ['2026-03-29T03:30', '2026-10-25T01:15', '2027-01-01T00:00']) {
			expect(toBerlinLocal(parseBerlinLocal(v)!)).toBe(v);
		}
	});
	it('rejects garbage', () => {
		expect(parseBerlinLocal('morgen')).toBeNull();
	});
});

describe('entryInputSchema', () => {
	const base = { kind: 'post', title: 'Hallo', slug: '', card: {} };
	it('applies defaults', () => {
		const e = entryInputSchema.parse(base);
		expect(e.card).toMatchObject({ template: 'bigtype', tone: 'red', items: [] });
		expect(e.startsAt).toBeNull();
	});
	it('requires a start for events', () => {
		expect(entryInputSchema.safeParse({ ...base, kind: 'event', startsAt: '' }).success).toBe(
			false
		);
	});
	it('only accepts https ticket links', () => {
		const r = entryInputSchema.safeParse({ ...base, ticketUrl: 'javascript:alert(1)' });
		expect(r.success).toBe(false);
	});
});

describe('joinGerman', async () => {
	const { joinGerman } = await import('./product.ts');
	it('joins with commas and "und"', () => {
		expect(joinGerman(['Grau'])).toBe('Grau');
		expect(joinGerman(['Grau', 'Navy'])).toBe('Grau und Navy');
		expect(joinGerman(['XS', 'S', 'M'])).toBe('XS, S und M');
	});
});
