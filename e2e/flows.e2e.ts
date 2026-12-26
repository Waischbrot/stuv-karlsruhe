import { expect, test, type Page } from '@playwright/test';
import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL ?? 'postgres://stuv:stuv@localhost:5432/stuv', {
	max: 1
});
test.afterAll(() => sql.end());

async function storedCount(subject: string) {
	const [row] = await sql<{ n: number }[]>`
		select count(*)::int as n from feedback where subject = ${subject}`;
	return row.n;
}

/** Opens the form "10 s ago", so the time trap (min. 3 s fill time) does not fire. */
async function openKummerkasten(page: Page) {
	await page.clock.setSystemTime(Date.now() - 10_000);
	await page.goto('/kummerkasten');
	// Hydrated: the start time is set on mount, before that it is 0.
	await expect(page.locator('input[name="t"]')).not.toHaveValue('0');
}

async function fillAndSend(page: Page, subject: string) {
	await page.getByLabel('Worum geht es?').fill(subject);
	await page.getByLabel('Deine Nachricht').fill('Das ist eine Testnachricht aus dem E2E-Test.');
	await page.getByRole('button', { name: 'Abschicken' }).click();
	await expect(page.getByText(/Danke/)).toBeVisible();
}

test.describe('Kummerkasten', () => {
	test('stores a valid message', async ({ page }) => {
		const subject = `e2e ok ${Date.now()}`;
		await openKummerkasten(page);
		await fillAndSend(page, subject);
		expect(await storedCount(subject)).toBe(1);
		await sql`delete from feedback where subject = ${subject}`;
	});

	test('honeypot fakes success and stores nothing', async ({ page }) => {
		const subject = `e2e bot ${Date.now()}`;
		await openKummerkasten(page);
		// Hidden from people, bots fill it anyway.
		await page
			.locator('input[name="website"]')
			.evaluate((el: HTMLInputElement) => (el.value = 'https://spam.example'));
		await fillAndSend(page, subject);
		expect(await storedCount(subject)).toBe(0);
	});
});

test('studio data requests need a login', async ({ request }) => {
	// Skips the layout load (`0`) and only asks for the page data.
	const res = await request.get('/studio/__data.json?x-sveltekit-invalidated=001', {
		maxRedirects: 0
	});
	expect(res.status()).toBe(401);
	expect(await res.text()).not.toContain('"type":"data"');
});

test('unknown pages show the 404 page', async ({ page }) => {
	const res = await page.goto('/gibt-es-nicht');
	expect(res?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seite nicht gefunden');
	await expect(page.getByRole('link', { name: 'Zur Startseite' }).first()).toBeVisible();
});
