import { desc, eq, lt } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '#lib/server/db/index.ts';
import { feedback } from '#lib/server/db/schema.ts';

/** Messages are deleted automatically after this many days (stated in the Datenschutzerklärung). */
export const RETENTION_DAYS = 180;

export const feedbackSchema = z.object({
	subject: z.string().trim().min(2, 'Betreff fehlt').max(120),
	message: z.string().trim().min(10, 'Nachricht ist zu kurz').max(5000),
	contact: z.string().trim().max(200).default('')
});

export async function createFeedback(input: z.infer<typeof feedbackSchema>) {
	await db.insert(feedback).values(input);
}

export async function listFeedback() {
	const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000);
	await db.delete(feedback).where(lt(feedback.createdAt, cutoff));
	return db.select().from(feedback).orderBy(desc(feedback.createdAt));
}

export async function deleteFeedback(id: string) {
	await db.delete(feedback).where(eq(feedback.id, id));
}
