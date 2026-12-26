import { describe, expect, it } from 'vitest';
import { sportSchema } from './sport.ts';

describe('sport', () => {
	it('accepts only WhatsApp links', () => {
		const base = { name: 'Laufen' };
		expect(sportSchema.safeParse({ ...base, whatsapp: '' }).success).toBe(true);
		expect(
			sportSchema.safeParse({ ...base, whatsapp: 'https://chat.whatsapp.com/abc' }).success
		).toBe(true);
		expect(sportSchema.safeParse({ ...base, whatsapp: 'https://evil.example/' }).success).toBe(
			false
		);
	});
});
