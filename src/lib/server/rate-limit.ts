import { createHmac } from 'node:crypto';
import { BETTER_AUTH_SECRET } from '$app/env/private';

/** Keys (IPs, emails) are only kept as HMAC, never in plain text. */
const pseudonymize = (key: string) =>
	createHmac('sha256', BETTER_AUTH_SECRET).update(key).digest('base64url');

/** Minimal in-memory fixed-window limiter. Fine for a single container. */
export function createRateLimiter(max: number, windowMs: number) {
	const hits = new Map<string, { count: number; reset: number }>();
	return (key: string): boolean => {
		const now = Date.now();
		const id = pseudonymize(key);
		const hit = hits.get(id);
		if (!hit || hit.reset < now) {
			if (hits.size > 10_000) hits.clear();
			hits.set(id, { count: 1, reset: now + windowMs });
			return true;
		}
		hit.count++;
		return hit.count <= max;
	};
}
