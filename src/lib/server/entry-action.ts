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
	return { data: parsed.data };
}
