import { z } from 'zod';

export const ROLES = ['admin', 'user'] as const;
export type Role = (typeof ROLES)[number];

export const inviteSchema = z.object({
	email: z.email('Ungültige E-Mail'),
	role: z.enum(ROLES)
});

export const acceptInviteSchema = z
	.object({
		name: z.string().trim().min(2, 'Name fehlt').max(80),
		password: z.string().min(12, 'Passwort braucht mindestens 12 Zeichen').max(128),
		confirm: z.string()
	})
	.refine((v) => v.password === v.confirm, {
		message: 'Passwörter stimmen nicht überein',
		path: ['confirm']
	});
