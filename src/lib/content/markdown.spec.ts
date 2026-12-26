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
	it('drops protocol-relative links', () => {
		expect(renderMarkdown('[a](//evil.example)')).not.toContain('href');
		expect(renderMarkdown('[a](/\\evil.example)')).not.toContain('href');
		expect(renderMarkdown('[a](/merch)')).toContain('href="/merch"');
	});
	it('opens external links safely', () => {
		expect(renderMarkdown('[a](https://x.de)')).toContain('rel="noopener noreferrer"');
		expect(renderMarkdown('[a](/merch)')).not.toContain('target=');
	});
	it('demotes h1 to h2', () => {
		expect(renderMarkdown('# Über uns')).toContain('<h2 id="ueber-uns">Über uns</h2>');
	});
});

describe('renderMarkdown images', () => {
	it('allows same-origin /img and /media paths only', () => {
		expect(renderMarkdown('![a](/img/x.webp)')).toContain('<img src="/img/x.webp"');
		expect(renderMarkdown('![a](http://evil.test/x.png)')).not.toContain('<img');
		expect(renderMarkdown('![a](https://evil.test/x.png)')).not.toContain('<img');
	});
	it('turns a lone image into a figure with caption', () => {
		const html = renderMarkdown('![Alt](/media/abc "Unterschrift")');
		expect(html).toContain('<figure><img src="/media/abc" alt="Alt"');
		expect(html).toContain('<figcaption>Unterschrift</figcaption>');
	});
	it('puts images without blank line between them in a row', () => {
		const html = renderMarkdown('![a](/media/a)\n![b](/media/b)');
		expect(html).toContain('grid-cols-2');
		expect(html.match(/<img/g)).toHaveLength(2);
	});
});
