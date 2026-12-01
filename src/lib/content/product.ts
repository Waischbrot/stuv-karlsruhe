import { z } from 'zod';

/** One colour of a product with its photo. */
export const variantSchema = z.object({
	color: z.string().trim().min(1, 'Farbe fehlt').max(30),
	image: z
		.string()
		.trim()
		.max(300)
		.refine((s) => s === '' || s.startsWith('/media/') || s.startsWith('/img/'), 'Bild ungültig')
});
export type Variant = z.infer<typeof variantSchema>;

/** Swatch colours for common colour names; unknown names fall back to grey. */
const SWATCHES: Record<string, string> = {
	grau: '#9aa0a4',
	navy: '#1c2a4a',
	weiß: '#ffffff',
	weiss: '#ffffff',
	schwarz: '#161616',
	rot: '#e2001a',
	rosa: '#fcdde6',
	grün: '#3f7d4f'
};
export const swatch = (color: string) => SWATCHES[color.trim().toLowerCase()] ?? '#c9c9c9';

/** "XS, S, M" → ["XS", "S", "M"] */
export const splitList = (s: string) =>
	s
		.split(',')
		.map((x) => x.trim())
		.filter(Boolean);

/** ["Grau", "Navy", "Weiß"] → "Grau, Navy und Weiß" */
export function joinGerman(items: string[]): string {
	if (items.length <= 1) return items.join('');
	return `${items.slice(0, -1).join(', ')} und ${items.at(-1)}`;
}
