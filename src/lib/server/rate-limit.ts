/** Minimal in-memory fixed-window limiter. Fine for a single container. */
export function createRateLimiter(max: number, windowMs: number) {
	const hits = new Map<string, { count: number; reset: number }>();
	return (key: string): boolean => {
		const now = Date.now();
		const hit = hits.get(key);
		if (!hit || hit.reset < now) {
			if (hits.size > 10_000) hits.clear();
			hits.set(key, { count: 1, reset: now + windowMs });
			return true;
		}
		hit.count++;
		return hit.count <= max;
	};
}
