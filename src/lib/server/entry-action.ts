import { fail } from '@sveltejs/kit';
import type { z } from 'zod';
import { text } from '#lib/server/form.ts';
import { entryInputSchema } from '#lib/content/entry.ts';
import { FORM_FIELD } from '#lib/content/entry-form.ts';

/** Editor field names as the labels next to the inputs. */
const LABELS: Record<string, string> = {
	kind: 'Art',
	title: 'Titel',
	slug: 'Adresse',
	excerpt: 'Kurzbeschreibung',
	body: 'Text',
	card: 'Vorschaubild',
	coverId: 'Foto',
	startsAt: 'Beginn',
	endsAt: 'Ende',
	location: 'Ort',
	ticketUrl: 'Link zum Ticketshop'
};

/** First issue as a sentence for the editor, without internal field keys. */
function entryIssue(error: z.ZodError): string {
	const issue = error.issues[0];
	const label = LABELS[String(issue.path[0])] ?? 'Eingabe';
	if (issue.path[0] === 'slug' && issue.code === 'invalid_format') {
		return 'Die Adresse darf nur a–z, 0–9 und Bindestriche enthalten';
	}
	switch (issue.code) {
		case 'custom':
			return issue.message === 'Ungültiges Datum'
				? `${label} ist kein gültiges Datum`
				: issue.message;
		case 'too_big':
			return `${label} ist zu lang`;
		case 'too_small':
			// Only the title has a minimum with its own message ("Titel fehlt").
			return issue.path[0] === 'title' ? issue.message : `${label} ist zu kurz`;
		default:
			return `${label} ist ungültig`;
	}
}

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
	if (!parsed.success) return { failure: fail(400, { error: entryIssue(parsed.error) }) };
	// The clicked button decides the publish state: publish, draft, or keep as edited.
	const intent = text(form, 'intent');
	if (intent === 'publish') parsed.data.published = true;
	if (intent === 'draft') parsed.data.published = false;
	return { data: parsed.data };
}
