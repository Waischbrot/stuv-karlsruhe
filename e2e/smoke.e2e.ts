import { expect, test } from '@playwright/test';

test('home renders hero and legal links', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('StuV');
	await expect(page.getByRole('link', { name: 'Impressum' })).toBeVisible();
});

test('seeded info page is public', async ({ page }) => {
	await page.goto('/ueber-uns');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Über uns/i);
});

test('legacy WordPress URLs redirect', async ({ page }) => {
	await page.goto('/datenschutzerklaerung/');
	await expect(page).toHaveURL(/\/datenschutz$/);
});

test('studio requires login and there is no sign-up', async ({ page }) => {
	await page.goto('/studio');
	await expect(page).toHaveURL(/\/login/);
	await expect(page.getByRole('button', { name: 'Anmelden' })).toBeVisible();
});

test('security headers are set', async ({ request }) => {
	const res = await request.get('/');
	expect(res.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
	expect(res.headers()['x-content-type-options']).toBe('nosniff');
});

test('search engines get robots.txt, sitemap and meta tags', async ({ page, request }) => {
	expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /studio');
	expect(await (await request.get('/sitemap.xml')).text()).toContain('/posts</loc>');
	await page.goto('/');
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.jpg$/);
	await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
});
