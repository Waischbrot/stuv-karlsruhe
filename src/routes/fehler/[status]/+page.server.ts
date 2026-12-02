import { error } from '@sveltejs/kit';
import { dev } from '$app/env';
import type { PageServerLoad } from './$types';

/** Dev only: /fehler/500 shows the error page for that status. Production answers 404. */
export const load: PageServerLoad = ({ params }) => {
	const status = Number(params.status);
	if (!dev || !(status >= 400 && status <= 599)) error(404, 'Nicht gefunden');
	error(status, 'Testfehler');
};
