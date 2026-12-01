import { fail, redirect } from '@sveltejs/kit';
import { requireUser } from '#lib/server/guard.ts';
import { text } from '#lib/server/form.ts';
import { create, listAll, productSchema, remove, update } from '#lib/server/services/products.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireUser(locals, url);
	return { products: await listAll() };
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

function parse(form: FormData) {
	return productSchema.safeParse({
		name: text(form, 'name'),
		description: text(form, 'description'),
		price: text(form, 'price'),
		variants: variants(form),
		sizes: text(form, 'sizes'),
		fits: text(form, 'fits'),
		sort: text(form, 'sort') || '0',
		active: form.get('active') === 'on'
	});
}

export const actions: Actions = {
	create: async ({ request, locals }) => {
		requireUser(locals);
		const parsed = parse(await request.formData());
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0].message });
		await create(parsed.data);
		redirect(303, '/studio/merch');
	},
	save: async ({ request, locals }) => {
		requireUser(locals);
		const form = await request.formData();
		const id = text(form, 'id');
		const parsed = parse(form);
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0].message, id });
		await update(id, parsed.data);
		return { saved: id };
	},
	delete: async ({ request, locals }) => {
		requireUser(locals);
		await remove(text(await request.formData(), 'id'));
	}
};
