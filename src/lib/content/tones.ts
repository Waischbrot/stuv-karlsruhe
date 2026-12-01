import type { CardTone } from './card.ts';

/** Tailwind classes per card tone. Single source for cards, tiles and page headers. */
export const TONE_CLASSES: Record<CardTone, string> = {
	red: 'bg-red text-white',
	paper: 'bg-white text-ink',
	pink: 'bg-pink text-red',
	olive: 'bg-olive text-ink',
	orange: 'bg-orange text-ink',
	grey: 'bg-grey text-white',
	ink: 'bg-ink text-paper'
};

/** Highlight colour (quote marks) per tone. */
export const TONE_ACCENT: Record<CardTone, string> = {
	red: 'text-paper',
	paper: 'text-red',
	pink: 'text-red',
	olive: 'text-ink',
	orange: 'text-paper',
	grey: 'text-paper',
	ink: 'text-red'
};
