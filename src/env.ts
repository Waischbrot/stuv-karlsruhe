import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'Postgres connection string.' },
	ORIGIN: { description: 'Public base URL, e.g. `https://stuv-karlsruhe.de`.' },
	BETTER_AUTH_SECRET: {
		description: 'Session signing secret, ≥32 random chars (`openssl rand -base64 32`).'
	},
	UPLOAD_DIR: {
		description: 'Directory for uploaded images (Docker volume in production).',
		schema: (value) => value || './data/uploads'
	},
	BOOTSTRAP_ADMIN_EMAIL: {
		description:
			'If set and no user exists yet, a one-time admin invite link is logged on startup.',
		schema: optional
	}
});
