import { asc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { sport } from '#lib/server/db/schema.ts';
import type { SportInput } from '#lib/content/sport.ts';

export function listSports({ activeOnly = false } = {}) {
	const query = db.select().from(sport).orderBy(asc(sport.sort), asc(sport.name));
	return activeOnly ? query.where(eq(sport.active, true)) : query;
}

export async function createSport(input: SportInput) {
	await db.insert(sport).values(input);
}

export async function updateSport(id: string, input: SportInput) {
	await db.update(sport).set(input).where(eq(sport.id, id));
}

export async function deleteSport(id: string) {
	await db.delete(sport).where(eq(sport.id, id));
}

/**
 * Placeholder sports until the real details are filled in via the Studio.
 * Only on an empty table; the Studio owns them afterwards.
 */
export async function seedSports() {
	const [existing] = await db.select({ id: sport.id }).from(sport).limit(1);
	if (existing) return;
	const placeholder = (name: string, sort: number) => ({
		name,
		description: `[Platzhalter: Beschreibung ${name}]`,
		audience: '[Platzhalter: Für wen]',
		schedule: '[Platzhalter: Wann ungefähr]',
		location: '[Platzhalter: Wo]',
		bring: '[Platzhalter: Mitbringen]',
		sort
	});
	await db
		.insert(sport)
		.values([
			placeholder('Basketball', 10),
			placeholder('Volleyball', 20),
			placeholder('Badminton', 30),
			placeholder('Bouldern', 40)
		]);
	console.info('[seed] inserted sports');
}
