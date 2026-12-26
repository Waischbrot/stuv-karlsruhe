import { asc, count, eq } from 'drizzle-orm';
import type { ProductInput } from '#lib/content/product.ts';
import { db } from '#lib/server/db/index.ts';
import { product, type Product } from '#lib/server/db/schema.ts';
import { mediaIdsIn, pruneImages } from '#lib/server/services/media.ts';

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

const imagesOf = (p: Pick<Product, 'variants'> | undefined) =>
	p ? p.variants.flatMap((v) => mediaIdsIn(v.image)) : [];

export async function updateProduct(id: string, input: ProductInput) {
	const [before] = await db.select().from(product).where(eq(product.id, id)).limit(1);
	await db.update(product).set(toValues(input)).where(eq(product.id, id));
	const kept = new Set(input.variants.flatMap((v) => mediaIdsIn(v.image)));
	await pruneImages(imagesOf(before).filter((m) => !kept.has(m)));
}

export async function removeProduct(id: string) {
	const [removed] = await db.delete(product).where(eq(product.id, id)).returning();
	await pruneImages(imagesOf(removed));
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
