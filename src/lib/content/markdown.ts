import { Marked, type Tokens } from 'marked';
import { slugify } from './slug.ts';

const SAFE_PROTOCOL = /^(https?:|mailto:|tel:|\/|#)/i;

const escape = (s: string) =>
	s.replace(
		/[&<>"']/g,
		(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
	);

/**
 * Markdown → HTML for editor content. Raw HTML is escaped (never rendered),
 * links/images are restricted to safe protocols, external links open in a new tab.
 */
const marked = new Marked({
	gfm: true,
	breaks: true,
	renderer: {
		html: ({ text }: Tokens.HTML | Tokens.Tag) => escape(text),
		link({ href, title, tokens }: Tokens.Link) {
			const text = this.parser.parseInline(tokens);
			if (!SAFE_PROTOCOL.test(href)) return text;
			const external = /^https?:/i.test(href);
			const attrs = [
				`href="${escape(href)}"`,
				title ? `title="${escape(title)}"` : '',
				external ? 'target="_blank" rel="noopener noreferrer"' : ''
			];
			return `<a ${attrs.filter(Boolean).join(' ')}>${text}</a>`;
		},
		image({ href, text }: Tokens.Image) {
			if (!/^(https:|\/(media|img)\/)/i.test(href)) return escape(text);
			return `<img src="${escape(href)}" alt="${escape(text)}" loading="lazy">`;
		},
		heading({ tokens, depth }: Tokens.Heading) {
			const level = Math.min(Math.max(depth, 2), 4); // page owns the <h1>
			const id = slugify(tokens.map((t) => t.raw).join(''));
			return `<h${level} id="${id}">${this.parser.parseInline(tokens)}</h${level}>`;
		}
	}
});

export function renderMarkdown(source: string): string {
	return marked.parse(source, { async: false });
}
