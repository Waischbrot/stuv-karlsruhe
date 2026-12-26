import { z } from 'zod';

/** Kummerkasten message. No IP or other metadata, only what the sender types. */
export const feedbackSchema = z.object({
	subject: z.string().trim().min(2, 'Betreff fehlt').max(120),
	message: z.string().trim().min(10, 'Nachricht ist zu kurz').max(5000),
	contact: z.string().trim().max(200).default('')
});
export type FeedbackInput = z.infer<typeof feedbackSchema>;
