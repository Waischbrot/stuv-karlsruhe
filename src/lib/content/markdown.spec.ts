import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown.ts';

describe('renderMarkdown', () => {
	it('escapes raw HTML', () => {
		const html = renderMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
		expect(html).not.toContain('<script');
		expect(html).not.toContain('<img src=x');
	});
	it('drops unsafe link protocols but keeps the text', () => {
		const html = renderMarkdown('[klick](javascript:alert(1))');
		expect(html).not.toContain('href');
		expect(html).toContain('klick');
	});
	it('opens external links safely', () => {
		expect(renderMarkdown('[a](https://x.de)')).toContain('rel="noopener noreferrer"');
		expect(renderMarkdown('[a](/merch)')).not.toContain('target=');
	});
	it('demotes h1 to h2', () => {
		expect(renderMarkdown('# Über uns')).toContain('<h2 id="ueber-uns">Über uns</h2>');
	});
});
