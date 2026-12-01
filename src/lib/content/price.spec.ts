import { describe, expect, it } from 'vitest';
import { formatPrice, parsePrice } from './price.ts';

describe('formatPrice', () => {
	it('formats cents as German euros', () => {
		expect(formatPrice(1000)).toBe('10,00 €');
		expect(formatPrice(450)).toBe('4,50 €');
		expect(formatPrice(0)).toBe('0,00 €');
	});
});

describe('parsePrice', () => {
	it('parses German and plain decimals', () => {
		expect(parsePrice('10')).toBe(1000);
		expect(parsePrice('4,5')).toBe(450);
		expect(parsePrice('12.99 €')).toBe(1299);
	});
	it('rejects garbage', () => {
		expect(parsePrice('abc')).toBeNull();
		expect(parsePrice('-3')).toBeNull();
		expect(parsePrice('')).toBeNull();
	});
});
