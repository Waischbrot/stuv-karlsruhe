import { createHmac } from 'node:crypto';
import { isIPv6 } from 'node:net';
import { BETTER_AUTH_SECRET } from '$app/env/private';

const MAX_KEYS = 10_000;

/** Keys (IPs, emails) are only kept as HMAC, never in plain text. */
const pseudonymize = (key: string) =>
	createHmac('sha256', BETTER_AUTH_SECRET).update(key).digest('base64url');

/**
 * Normalizes a client address for limiting: IPv6 by its /64 prefix (one subscriber
 * usually gets a whole /64), IPv4-mapped IPv6 as plain IPv4.
 */
export function ipKey(ip: string): string {
	const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
	if (mapped) return mapped[1];
	if (!isIPv6(ip)) return ip;
	const [head, tail = ''] = ip.split('%')[0].toLowerCase().split('::');
	const left = head ? head.split(':') : [];
	const right = tail ? tail.split(':') : [];
	const full = ip.includes('::')
		? [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right]
		: left;
	return `${full
		.slice(0, 4)
		.map((g) => g.padStart(4, '0'))
		.join(':')}::/64`;
}

/**
 * Minimal in-memory fixed-window limiter. Fine for a single container.
 * Bounded: expired entries are evicted first, then the oldest ones.
 */
export function createRateLimiter(max: number, windowMs: number) {
	// Map keeps insertion order; entries are re-inserted on reset, so the first one is the oldest.
	const hits = new Map<string, { count: number; reset: number }>();

	function evict(now: number) {
		for (const [id, hit] of hits) {
			if (hit.reset < now) hits.delete(id);
		}
		for (const id of hits.keys()) {
			if (hits.size < MAX_KEYS) break;
			hits.delete(id);
		}
	}

	return (key: string): boolean => {
		const now = Date.now();
		const id = pseudonymize(key);
		const hit = hits.get(id);
		if (!hit || hit.reset < now) {
			hits.delete(id);
			if (hits.size >= MAX_KEYS) evict(now);
			hits.set(id, { count: 1, reset: now + windowMs });
			return true;
		}
		hit.count++;
		return hit.count <= max;
	};
}
