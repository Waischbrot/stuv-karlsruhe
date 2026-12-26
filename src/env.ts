import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'Postgres connection string.' },
	ORIGIN: { description: 'Public base URL, e.g. `https://stuv-karlsruhe.de`.' },
	BETTER_AUTH_SECRET: {
		description: 'Session signing secret, ≥32 random chars (`openssl rand -base64 32`).',
		schema: (value) => {
			if (!value || value.length < 32)
				throw new Error('BETTER_AUTH_SECRET must be at least 32 characters');
			return value;
		}
	},
	UPLOAD_DIR: {
		description: 'Directory for uploaded images (Docker volume in production).',
		schema: (value) => value || './data/uploads'
	},
	INSTAGRAM_TOKEN: {
		description:
			'Long-lived Instagram API token (Instagram Login, Professional account). Feed is hidden when unset.',
		schema: optional
	},
	BOOTSTRAP_ADMIN_EMAIL: {
		description:
			'If set and no user exists yet, a one-time admin invite link is logged on startup.',
		schema: optional
	}
});
