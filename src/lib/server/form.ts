import { fail } from '@sveltejs/kit';
import { z } from 'zod';

/** Reads a text field from FormData; files and missing fields become ''. */
export function text(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value : '';
}

const uuid = z.uuid();

/** Returns the id if it is a UUID, otherwise undefined. Check before passing ids from URLs or forms to the DB. */
export function parseId(value: unknown): string | undefined {
	const parsed = uuid.safeParse(value);
	return parsed.success ? parsed.data : undefined;
}

/** First zod issue as a readable message, e.g. "endsAt: Ende liegt vor dem Start". */
export function issueMessage(error: z.ZodError, withPath = true): string {
	const issue = error.issues[0];
	const path = issue.path.join('.');
	return withPath && path ? `${path}: ${issue.message}` : issue.message;
}

/**
 * Validates `values` with `schema`. Returns either the parsed data or a `fail(400)`
 * to return from the action. `extra` is merged into the failure (e.g. form values to refill).
 */
export function validate<S extends z.ZodType, E extends object = object>(
	schema: S,
	values: unknown,
	extra?: E
) {
	const parsed = schema.safeParse(values);
	if (parsed.success) return { data: parsed.data };
	return { failure: fail(400, { ...(extra as E), error: issueMessage(parsed.error, false) }) };
}
