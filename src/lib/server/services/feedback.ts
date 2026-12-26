import { desc, eq, gte, lt } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { feedback } from '#lib/server/db/schema.ts';
import type { FeedbackInput } from '#lib/content/feedback.ts';

/** Messages are deleted automatically after this many days (stated in the Datenschutzerklärung). */
export const RETENTION_DAYS = 180;

export async function createFeedback(input: FeedbackInput) {
	await db.insert(feedback).values(input);
}

const cutoff = () => new Date(Date.now() - RETENTION_DAYS * 86_400_000);

/** Deletes messages older than RETENTION_DAYS. Runs on a schedule from hooks.server.ts. */
export async function purgeExpiredFeedback(): Promise<void> {
	await db.delete(feedback).where(lt(feedback.createdAt, cutoff()));
}

/** Expired messages are hidden even if the next purge has not run yet. */
export function listFeedback() {
	return db
		.select()
		.from(feedback)
		.where(gte(feedback.createdAt, cutoff()))
		.orderBy(desc(feedback.createdAt));
}

export async function deleteFeedback(id: string) {
	await db.delete(feedback).where(eq(feedback.id, id));
}
