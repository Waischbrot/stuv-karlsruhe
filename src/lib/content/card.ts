import { z } from 'zod';

/** Visual templates for the Instagram-style post card. */
export const CARD_TEMPLATES = ['bigtype', 'quote', 'list', 'photo'] as const;
export const CARD_TONES = ['red', 'paper', 'pink', 'olive', 'orange', 'grey', 'ink'] as const;

export type CardTemplate = (typeof CARD_TEMPLATES)[number];
export type CardTone = (typeof CARD_TONES)[number];

export const TEMPLATE_LABELS: Record<CardTemplate, string> = {
	bigtype: 'Big Type',
	quote: 'Zitat',
	list: 'Liste',
	photo: 'Foto'
};

export const TONE_LABELS: Record<CardTone, string> = {
	red: 'Rot',
	paper: 'Papier',
	pink: 'Rosa',
	olive: 'Olive',
	orange: 'Orange',
	grey: 'Grau',
	ink: 'Tinte'
};

export const cardSchema = z.object({
	template: z.enum(CARD_TEMPLATES).default('bigtype'),
	tone: z.enum(CARD_TONES).default('red'),
	/** Big text on the card. Falls back to the entry title when empty. */
	headline: z.string().trim().max(120).default(''),
	/** Small line under the headline (quote author, subtitle). */
	caption: z.string().trim().max(80).default(''),
	/** Bullet items for the `list` template. */
	items: z.array(z.string().trim().min(1).max(60)).max(6).default([])
});

export type Card = z.infer<typeof cardSchema>;
