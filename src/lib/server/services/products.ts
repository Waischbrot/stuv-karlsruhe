import { asc, count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { parsePrice } from '#lib/content/price.ts';
import { variantSchema } from '#lib/content/product.ts';
import { db } from '#lib/server/db/index.ts';
import { product } from '#lib/server/db/schema.ts';

export const productSchema = z.object({
	name: z.string().trim().min(2, 'Name fehlt').max(80),
	description: z.string().trim().max(500).default(''),
	price: z.string().transform((s, ctx) => {
		const cents = parsePrice(s);
		if (cents === null) ctx.addIssue({ code: 'custom', message: 'Preis ungültig' });
		return cents ?? 0;
	}),
	variants: z.array(variantSchema).min(1, 'Mindestens eine Farbe').max(8),
	sizes: z.string().trim().max(80).default(''),
	fits: z.string().trim().max(80).default(''),
	sort: z.coerce.number().int().min(0).max(9999).default(0),
	active: z.boolean().default(false)
});
export type ProductInput = z.infer<typeof productSchema>;

const toValues = ({ price, ...rest }: ProductInput) => ({ ...rest, priceCents: price });

export function listActive() {
	return db
		.select()
		.from(product)
		.where(eq(product.active, true))
		.orderBy(asc(product.sort), asc(product.name));
}

export function listAll() {
	return db.select().from(product).orderBy(asc(product.sort), asc(product.name));
}

export async function create(input: ProductInput) {
	await db.insert(product).values(toValues(input));
}

export async function update(id: string, input: ProductInput) {
	await db.update(product).set(toValues(input)).where(eq(product.id, id));
}

export async function remove(id: string) {
	await db.delete(product).where(eq(product.id, id));
}

/** Inserts the current StuV merch when the table is empty. */
export async function seedProducts() {
	const [{ n }] = await db.select({ n: count() }).from(product);
	if (n > 0) return;
	await db.insert(product).values([
		{
			name: 'Hoodie',
			description: 'Weicher Hoodie mit Karlsruhe-Print im College-Look.',
			priceCents: 1000,
			variants: [
				{ color: 'Grau', image: '/img/merch/hoodie-grau.webp' },
				{ color: 'Navy', image: '/img/merch/hoodie-navy.webp' }
			],
			sizes: 'XS, S, M, L, XL, XXL',
			fits: 'Unisex',
			sort: 1
		},
		{
			name: 'T-Shirt',
			description: 'Das Shirt zum Hoodie, für Sommer, Sport und Ersti-Woche.',
			priceCents: 400,
			variants: [
				{ color: 'Weiß', image: '/img/merch/tshirt-weiss.webp' },
				{ color: 'Navy', image: '/img/merch/tshirt-navy.webp' }
			],
			sizes: 'XS, S, M, L, XL',
			fits: 'Unisex, Women’s Fit',
			sort: 2
		}
	]);
}
