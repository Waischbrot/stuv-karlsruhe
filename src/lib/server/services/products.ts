import { asc, count, eq } from 'drizzle-orm';
import type { ProductInput } from '#lib/content/product.ts';
import { db } from '#lib/server/db/index.ts';
import { product } from '#lib/server/db/schema.ts';

const toValues = ({ price, ...rest }: ProductInput) => ({ ...rest, priceCents: price });

export function listActiveProducts() {
	return db
		.select()
		.from(product)
		.where(eq(product.active, true))
		.orderBy(asc(product.sort), asc(product.name));
}

export function listProducts() {
	return db.select().from(product).orderBy(asc(product.sort), asc(product.name));
}

export async function createProduct(input: ProductInput) {
	await db.insert(product).values(toValues(input));
}

export async function updateProduct(id: string, input: ProductInput) {
	await db.update(product).set(toValues(input)).where(eq(product.id, id));
}

export async function removeProduct(id: string) {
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
