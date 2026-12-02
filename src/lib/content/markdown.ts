import { Marked, type Tokens } from 'marked';
import { slugify } from './slug.ts';

const SAFE_PROTOCOL = /^(https?:|mailto:|tel:|\/|#)/i;
const SAFE_IMAGE = /^(https:|\/(media|img)\/)/i;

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
			if (!SAFE_IMAGE.test(href)) return escape(text);
			return `<img src="${escape(href)}" alt="${escape(text)}" loading="lazy">`;
		},
		/**
		 * A paragraph that holds only images becomes a figure (one image, title = caption)
		 * or a row of images side by side (several images without a blank line between).
		 */
		paragraph({ tokens }: Tokens.Paragraph) {
			const parts = tokens.filter((t) => t.type !== 'br' && !(t.type === 'text' && !t.raw.trim()));
			const images = parts.filter(
				(t): t is Tokens.Image => t.type === 'image' && SAFE_IMAGE.test((t as Tokens.Image).href)
			);
			if (!images.length || images.length !== parts.length) {
				return `<p>${this.parser.parseInline(tokens)}</p>\n`;
			}
			const img = (t: Tokens.Image, cls: string) =>
				`<img src="${escape(t.href)}" alt="${escape(t.text)}" loading="lazy" class="${cls}">`;
			const caption = (t: Tokens.Image) =>
				t.title ? `<figcaption>${escape(t.title)}</figcaption>` : '';
			if (images.length === 1) {
				return `<figure>${img(images[0], 'w-full')}${caption(images[0])}</figure>\n`;
			}
			const cols = images.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';
			return `<div class="not-prose my-8 grid gap-3 ${cols}">${images
				.map(
					(t) =>
						`<figure>${img(t, 'aspect-[4/5] w-full object-cover')}${t.title ? `<figcaption class="mt-1 text-sm text-grey">${escape(t.title)}</figcaption>` : ''}</figure>`
				)
				.join('')}</div>\n`;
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
