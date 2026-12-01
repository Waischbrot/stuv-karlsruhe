import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '#lib/server/db/index.ts';
import { sportSession } from '#lib/server/db/schema.ts';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Uhrzeit im Format HH:MM');

export const sportSchema = z
	.object({
		sport: z.string().trim().min(2, 'Sportart fehlt').max(80),
		weekday: z.coerce.number().int().min(1).max(7),
		startTime: time,
		endTime: z.union([time, z.literal('')]).default(''),
		location: z.string().trim().max(160).default(''),
		note: z.string().trim().max(300).default('')
	})
	.refine((v) => v.endTime === '' || v.endTime > v.startTime, {
		message: 'Das Ende muss nach dem Beginn liegen',
		path: ['endTime']
	});

export type SportInput = z.infer<typeof sportSchema>;

export function listSportSessions() {
	return db
		.select()
		.from(sportSession)
		.orderBy(asc(sportSession.weekday), asc(sportSession.startTime));
}

export async function createSportSession(input: SportInput) {
	await db.insert(sportSession).values(input);
}

export async function updateSportSession(id: string, input: SportInput) {
	await db.update(sportSession).set(input).where(eq(sportSession.id, id));
}

export async function deleteSportSession(id: string) {
	await db.delete(sportSession).where(eq(sportSession.id, id));
}

/** Start values taken from the StuV Instagram posts (Basketball, Badminton, Volleyball). Only on an empty table. */
export async function seedSportSessions() {
	const [existing] = await db.select({ id: sportSession.id }).from(sportSession).limit(1);
	if (existing) return;
	const kant = 'Sporthalle des Kant-Gymnasiums';
	const huebsch = 'Sporthalle der Heinrich-Hübsch-Schule';
	await db.insert(sportSession).values([
		{ sport: 'Basketball', weekday: 1, startTime: '17:30', endTime: '18:30', location: kant },
		{
			sport: 'Basketball',
			weekday: 4,
			startTime: '17:30',
			endTime: '19:00',
			location: 'Sporthalle der Hebel-Schule'
		},
		{
			sport: 'Badminton',
			weekday: 2,
			startTime: '20:30',
			endTime: '22:00',
			location: 'Sporthalle der Marylandschule'
		},
		{ sport: 'Badminton', weekday: 4, startTime: '17:30', endTime: '19:00', location: huebsch },
		{ sport: 'Volleyball', weekday: 1, startTime: '18:30', endTime: '22:30', location: kant },
		{ sport: 'Volleyball', weekday: 4, startTime: '18:15', endTime: '20:00', location: huebsch }
	]);
	console.info('[seed] inserted sport sessions');
}
