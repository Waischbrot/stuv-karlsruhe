import { describe, expect, it } from 'vitest';
import { LEGACY_REDIRECTS, legacyRedirect } from './redirects.ts';

describe('legacyRedirect', () => {
	it('maps old WordPress paths', () => {
		expect(legacyRedirect('/datenschutzerklaerung')).toBe('/datenschutz');
		expect(legacyRedirect('/kontakt')).toBe('/ueber-uns#kontakt');
		expect(legacyRedirect('/news')).toBe('/posts');
		expect(legacyRedirect('/blog')).toBe('/posts');
		expect(legacyRedirect('/sport')).toBe('/hochschulsport');
	});

	it('ignores trailing slashes', () => {
		expect(legacyRedirect('/datenschutzerklaerung/')).toBe('/datenschutz');
		expect(legacyRedirect('/events-anstehendes/ersti-monat-2//')).toBe('/posts');
	});

	it('leaves current and unknown paths alone', () => {
		expect(legacyRedirect('/')).toBeUndefined();
		expect(legacyRedirect('/posts')).toBeUndefined();
		expect(legacyRedirect('/datenschutz')).toBeUndefined();
		expect(legacyRedirect('/news/irgendwas')).toBeUndefined();
		expect(legacyRedirect('/constructor')).toBeUndefined();
		expect(legacyRedirect('/__proto__')).toBeUndefined();
	});

	it('only points to internal paths that are not redirected again', () => {
		for (const target of Object.values(LEGACY_REDIRECTS)) {
			expect(target).toMatch(/^\/(?!\/)/);
			expect(legacyRedirect(target.split('#')[0])).toBeUndefined();
		}
	});
});
