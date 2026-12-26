import { error, json } from '@sveltejs/kit';
import { text } from '#lib/server/form.ts';
import { requireUser } from '#lib/server/guard.ts';
import { saveImage } from '#lib/server/services/media.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const user = requireUser(locals);
	const form = await request.formData();
	const file = form.get('file');
	if (!(file instanceof File)) error(400, 'Keine Datei');
	try {
		const media = await saveImage(file, text(form, 'alt'), user.id);
		return json({ id: media.id, width: media.width, height: media.height });
	} catch (e) {
		console.error('[upload]', e);
		error(400, 'Das Bild konnte nicht hochgeladen werden. Probier eine andere Datei.');
	}
};
