import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { parseSeed } from './parse.ts';

describe('seed pages', () => {
	const dir = new URL('./pages/', import.meta.url);
	for (const file of readdirSync(dir)) {
		it(`${file} has title, excerpt and body`, () => {
			const { meta, body } = parseSeed(readFileSync(new URL(file, dir), 'utf8'));
			expect(meta.title).toBeTruthy();
			expect(meta.excerpt.length).toBeLessThanOrEqual(200);
			expect(body).not.toMatch(/^# /m);
		});
	}
});
