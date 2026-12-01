import { fail } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { entryInputSchema } from '#lib/content/entry.ts';
import { FORM_FIELD } from '#lib/content/entry-form.ts';

/** Parses + validates the editor submission. Returns either data or a `fail()` to return from the action. */
export async function parseEntryForm(request: Request) {
	const form = await request.formData();
	let raw: unknown;
	try {
		raw = JSON.parse(text(form, FORM_FIELD));
	} catch {
		return { failure: fail(400, { error: 'Ungültige Eingabe' }) };
	}
	const parsed = entryInputSchema.safeParse(raw);
	if (!parsed.success) {
		const issue = parsed.error.issues[0];
		return {
			failure: fail(400, { error: `${issue.path.join('.') || 'Eingabe'}: ${issue.message}` })
		};
	}
	// The clicked button decides the publish state: publish, draft, or keep as edited.
	const intent = text(form, 'intent');
	if (intent === 'publish') parsed.data.published = true;
	if (intent === 'draft') parsed.data.published = false;
	return { data: parsed.data };
}
