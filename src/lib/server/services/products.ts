import { asc, count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { parsePrice } from '#lib/content/price.ts';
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
	colors: z.string().trim().max(120).default(''),
	image: z
		.string()
		.trim()
		.max(300)
		.refine((s) => s === '' || s.startsWith('/media/') || s.startsWith('/img/'), 'Bild ungültig')
		.default(''),
	sort: z.coerce.number().int().min(0).max(9999).default(0),
	active: z.boolean().default(false)
});
export type ProductInput = z.infer<typeof productSchema>;

type Values = Omit<ProductInput, 'price'> & { priceCents: number };
const toValues = ({ price, ...rest }: ProductInput): Values => ({ ...rest, priceCents: price });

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

export async function get(id: string) {
	const [row] = await db.select().from(product).where(eq(product.id, id));
	return row ?? null;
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
export { remove as delete };

/** Inserts the two classic products when the table is empty. */
export async function seedProducts() {
	const [{ n }] = await db.select({ n: count() }).from(product);
	if (n > 0) return;
	await db.insert(product).values([
		{
			name: 'Hoodie',
			priceCents: 1000,
			colors: 'Grau, Navy',
			image: '/img/merch/hoodie-grau.webp',
			sort: 1
		},
		{
			name: 'T-Shirt',
			priceCents: 400,
			colors: 'Weiß, Navy',
			image: '/img/merch/tshirt-weiss.webp',
			sort: 2
		}
	]);
}
