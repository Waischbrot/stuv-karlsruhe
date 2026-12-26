import { z } from 'zod';

const field = (max: number) => z.string().trim().max(max).default('');

export const sportSchema = z.object({
	name: z.string().trim().min(2, 'Sportart fehlt').max(60),
	description: field(600),
	audience: field(200),
	schedule: field(200),
	location: field(300),
	bring: field(400),
	whatsapp: z
		.string()
		.trim()
		.max(300)
		.refine((s) => s === '' || /^https:\/\/(chat\.whatsapp\.com|wa\.me)\//.test(s), {
			message: 'WhatsApp-Link muss mit https://chat.whatsapp.com/ oder https://wa.me/ beginnen'
		})
		.default(''),
	sort: z.coerce.number().int().min(0).max(9999).default(0),
	active: z.boolean().default(false)
});
export type SportInput = z.infer<typeof sportSchema>;
