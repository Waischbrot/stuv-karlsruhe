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
 * Start values from the old StuV site (stuv-karlsruhe.de/hochschulsport) and the
 * StuV sport posts on Instagram. Only on an empty table; the Studio owns them afterwards.
 */
export async function seedSports() {
	const [existing] = await db.select({ id: sport.id }).from(sport).limit(1);
	if (existing) return;
	const kant = 'Sporthalle des Kant-Gymnasiums';
	const huebsch = 'Sporthalle der Heinrich-Hübsch-Schule';
	await db.insert(sport).values([
		{
			name: 'Basketball',
			description: 'Wir spielen zusammen in der Halle. Bring gern deine Freunde mit.',
			audience: '',
			schedule: 'Montags 17:30 bis 18:30 Uhr, donnerstags 17:30 bis 19 Uhr.',
			location: `Montags ${kant}, donnerstags Sporthalle der Hebel-Schule`,
			bring: '',
			sort: 10
		},
		{
			name: 'Volleyball',
			description: 'Volleyball in der Halle. Das Training organisiert der KTV.',
			audience: '',
			schedule: 'Montags ab 18:30 Uhr, donnerstags 18:15 bis 20 Uhr.',
			location: `Montags ${kant}, donnerstags ${huebsch}`,
			bring: '',
			sort: 20
		},
		{
			name: 'Badminton',
			description: 'Unsere Badminton-Gruppe trainiert zweimal pro Woche.',
			audience: '',
			schedule: 'Dienstags 20:30 bis 22 Uhr, donnerstags 17:30 bis 19 Uhr.',
			location: `Dienstags Sporthalle der Marylandschule, donnerstags ${huebsch}`,
			bring: 'Schläger und Bälle gibt es vor Ort, eigene Schläger sind auch willkommen.',
			sort: 30
		},
		{
			name: 'Laufen',
			description:
				'Wir laufen rund 6 km bei etwa 6 Minuten pro Kilometer. Strecke und Tempo passen wir an die Gruppe an.',
			audience: 'Alle, die locker mitlaufen wollen. Es geht um Spaß, nicht um Bestzeiten.',
			schedule:
				'Einmal pro Woche, den Tag stimmen wir in der Gruppe ab. Winter 18 Uhr, Sommer 19 Uhr.',
			location: 'Treffpunkt am Haupteingang der DHBW',
			bring: 'Laufschuhe',
			sort: 40
		},
		{
			name: 'Bouldern',
			description:
				'Wir treffen uns mindestens einmal pro Woche in einer der Karlsruher Boulderhallen und probieren die neuen Routen.',
			audience:
				'Gemischte kleine Gruppe von Anfänger*innen bis Fortgeschrittene. Neue Leute sind immer willkommen.',
			schedule: 'Mindestens einmal pro Woche, Tag und Halle stehen in der Gruppe.',
			location: 'Wechselnd: Boulderwelt, The Rock, Steil oder DAV-Kletterhalle',
			bring:
				'Eintritt und Leihschuhe zahlst du selbst, je nach Halle etwa 7 bis 10 Euro plus 3,50 bis 5 Euro für Schuhe.',
			sort: 50
		}
	]);
	console.info('[seed] inserted sports');
}
