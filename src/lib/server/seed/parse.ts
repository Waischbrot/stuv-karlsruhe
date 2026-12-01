/** Parses the tiny frontmatter format used by seed pages (`key: value` lines). */
export function parseSeed(raw: string) {
	const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
	if (!match) throw new Error('Seed page without frontmatter');
	const meta: Record<string, string> = Object.fromEntries(
		match[1].split('\n').map((line) => {
			const i = line.indexOf(':');
			return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
		})
	);
	return { meta, body: match[2].trim() };
}
