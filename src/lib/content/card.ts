import { z } from 'zod';

/** Visual templates for the Instagram-style post card. */
export const CARD_TEMPLATES = ['bigtype', 'photo', 'quote', 'list'] as const;
export const CARD_TONES = ['red', 'paper', 'pink', 'olive', 'orange', 'grey', 'ink'] as const;

export type CardTemplate = (typeof CARD_TEMPLATES)[number];
export type CardTone = (typeof CARD_TONES)[number];

export const TEMPLATE_LABELS: Record<CardTemplate, string> = {
	bigtype: 'Schlagzeile',
	photo: 'Foto',
	quote: 'Zitat',
	list: 'Liste'
};

export const TONE_LABELS: Record<CardTone, string> = {
	red: 'Rot',
	paper: 'Weiß',
	pink: 'Rosa',
	olive: 'Olive',
	orange: 'Orange',
	grey: 'Grau',
	ink: 'Schwarz'
};

const percent = z.number().min(0).max(100);

export const cardSchema = z.object({
	template: z.enum(CARD_TEMPLATES).default('bigtype'),
	tone: z.enum(CARD_TONES).default('red'),
	/** Big text on the card. Falls back to the entry title when empty. */
	headline: z.string().trim().max(120).default(''),
	/** Small line under the headline (quote author, subtitle). */
	caption: z.string().trim().max(80).default(''),
	/** Bullet items for the `list` template. */
	items: z.array(z.string().trim().min(1).max(60)).max(6).default([]),
	/** Photo template: the point of the image that must stay visible when cropped to 4:5. */
	focus: z.object({ x: percent, y: percent }).default({ x: 50, y: 50 }),
	/** Photo template: headline on the photo, or the photo alone. */
	overlay: z.boolean().default(true)
});

export type Card = z.infer<typeof cardSchema>;
