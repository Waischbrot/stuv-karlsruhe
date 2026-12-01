const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

/** Formats cents as German euro price, e.g. 1000 → "10,00 €". */
export function formatPrice(cents: number): string {
	return eur.format(cents / 100).replace(/\s/g, ' ');
}

/** Parses "10", "10,5" or "4,00" into cents. Returns null when invalid. */
export function parsePrice(input: string): number | null {
	const s = input.trim().replace(/\s|€/g, '').replace(',', '.');
	if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
	return Math.round(Number(s) * 100);
}
