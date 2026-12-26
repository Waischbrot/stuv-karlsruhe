import { fail } from '@sveltejs/kit';
import { productSchema } from '#lib/content/product.ts';
import { requireUser } from '#lib/server/guard.ts';
import { parseId, text, validate } from '#lib/server/form.ts';
import {
	createProduct,
	listProducts,
	removeProduct,
	updateProduct
} from '#lib/server/services/products.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireUser(locals, url);
	return { products: await listProducts() };
};

/** Variant rows arrive as parallel lists: variant_color[i] + variant_image[i]. */
function variants(form: FormData) {
	const str = (v: FormDataEntryValue | undefined) => (typeof v === 'string' ? v : '');
	const images = form.getAll('variant_image');
	return form
		.getAll('variant_color')
		.map((c, i) => ({ color: str(c), image: str(images[i]) }))
		.filter((v) => v.color.trim());
}

function parse(form: FormData, extra: Record<string, unknown> = {}) {
	return validate(
		productSchema,
		{
			name: text(form, 'name'),
			description: text(form, 'description'),
			price: text(form, 'price'),
			variants: variants(form),
			sizes: text(form, 'sizes'),
			fits: text(form, 'fits'),
			sort: text(form, 'sort') || '0',
			active: form.get('active') === 'on'
		},
		extra
	);
}

const badId = () => fail(400, { error: 'Ungültiges Produkt' });

export const actions: Actions = {
	create: async ({ request, locals }) => {
		requireUser(locals);
		const { data, failure } = parse(await request.formData());
		if (failure) return failure;
		await createProduct(data);
		return { created: true };
	},
	save: async ({ request, locals }) => {
		requireUser(locals);
		const form = await request.formData();
		const id = parseId(text(form, 'id'));
		if (!id) return badId();
		const { data, failure } = parse(form, { id });
		if (failure) return failure;
		await updateProduct(id, data);
		return { saved: id };
	},
	delete: async ({ request, locals }) => {
		requireUser(locals);
		const id = parseId(text(await request.formData(), 'id'));
		if (!id) return badId();
		await removeProduct(id);
		return { deleted: true };
	}
};
