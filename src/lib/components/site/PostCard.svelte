<!--
  Instagram-style card (4:5). Text scales with the card via container query units,
  so the same component works in the feed grid, detail page and editor preview.
-->
<script lang="ts">
	import type { Card } from '#lib/content/card.ts';
	import { TONE_ACCENT, TONE_CLASSES } from '#lib/content/tones.ts';
	import { TZ } from '#lib/content/time.ts';
	import { site } from '#lib/site.ts';

	type Props = {
		card: Card;
		title: string;
		coverId?: string | null;
		startsAt?: Date | null;
		class?: string;
	};
	let { card, title, coverId = null, startsAt = null, class: className = '' }: Props = $props();

	let headline = $derived(card.headline || title);
	let photo = $derived(card.template === 'photo' && Boolean(coverId));
	let tone = $derived(TONE_CLASSES[card.tone] ?? TONE_CLASSES.paper);
	let accent = $derived(TONE_ACCENT[card.tone] ?? TONE_ACCENT.paper);
	let date = $derived(
		startsAt
			? {
					day: startsAt.toLocaleDateString('de-DE', { day: '2-digit', timeZone: TZ }),
					month: startsAt
						.toLocaleDateString('de-DE', { month: 'short', timeZone: TZ })
						.replace('.', '')
				}
			: null
	);
</script>

<div
	class="@container relative isolate aspect-[4/5] w-full overflow-hidden rounded-[1.5cqw] {photo
		? 'bg-ink text-white'
		: tone} {className}"
>
	{#if photo}
		<img
			src="/media/{coverId}"
			alt=""
			class="absolute inset-0 -z-10 size-full object-cover"
			loading="lazy"
		/>
		<div class="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 to-black/10"></div>
	{/if}

	<div class="flex h-full flex-col p-[8cqw]">
		{#if card.template === 'quote'}
			<span aria-hidden="true" class="font-serif text-[34cqw] leading-[0.6] {accent}">“</span>
			<p class="mt-[6cqw] font-serif text-[11cqw] leading-[1] tracking-tight text-balance italic">
				{headline}
			</p>
			{#if card.caption}<p class="mt-auto text-[3.6cqw] font-bold tracking-wider uppercase">
					{card.caption}
				</p>{/if}
		{:else if card.template === 'list'}
			<p class="text-[9cqw] leading-[1] font-extrabold text-balance">{headline}</p>
			{#if card.caption}<p class="mt-[2cqw] text-[3.6cqw] font-semibold opacity-80">
					{card.caption}
				</p>{/if}
			<ul class="mt-[5cqw] grid grid-cols-2 gap-[2.5cqw]">
				{#each card.items as item, i (i)}
					<li
						class="rounded-[2cqw] bg-white p-[3cqw] text-[3.8cqw] leading-tight font-medium text-ink"
					>
						<span aria-hidden="true" class="mr-[1cqw] font-extrabold text-red">✕</span>{item}
					</li>
				{/each}
			</ul>
		{:else}
			<p
				class="mt-auto text-[13cqw] leading-[0.88] font-extrabold tracking-[-0.01em] text-balance uppercase [font-stretch:75%]"
			>
				{headline}
			</p>
			{#if card.caption}<p class="mt-[3cqw] text-[4cqw] font-semibold">{card.caption}</p>{/if}
		{/if}
		<p
			class="mt-[5cqw] text-[3cqw] font-medium opacity-70 {card.template === 'list'
				? 'mt-auto'
				: ''}"
		>
			{site.instagram.handle}
		</p>
	</div>

	{#if date}
		<div
			class="absolute top-[6cqw] right-[6cqw] flex rotate-6 flex-col items-center rounded-[3cqw] bg-white px-[3.5cqw] py-[2cqw] text-red shadow-lg"
		>
			<span class="text-[8cqw] leading-none font-black">{date.day}</span>
			<span class="text-[3cqw] font-bold uppercase">{date.month}</span>
		</div>
	{/if}
</div>
