<!--
  Instagram-style card (4:5). Text scales with the card via container query units and
  shrinks with its length (headlineSize), so it never runs past the edge.
  Used in feed, home, detail page and editor.
-->
<script lang="ts">
	import type { Card } from '#lib/content/card.ts';
	import { cardHeadline, headlineSize, withCardDefaults } from '#lib/content/card-layout.ts';
	import { TONE_ACCENT, TONE_CLASSES } from '#lib/content/tones.ts';
	import { TZ } from '#lib/content/time.ts';

	type Props = {
		card: Partial<Card>;
		title: string;
		coverId?: string | null;
		startsAt?: Date | null;
		/** Above the fold: load the photo right away. */
		eager?: boolean;
		class?: string;
	};
	let {
		card,
		title,
		coverId = null,
		startsAt = null,
		eager = false,
		class: className = ''
	}: Props = $props();

	let c = $derived(withCardDefaults(card));
	let headline = $derived(cardHeadline(c, title));
	let size = $derived(headlineSize(headline, c.template));
	let photo = $derived(c.template === 'photo' && Boolean(coverId));
	let showText = $derived(!photo || c.overlay);
	let tone = $derived(TONE_CLASSES[c.tone] ?? TONE_CLASSES.paper);
	let accent = $derived(TONE_ACCENT[c.tone] ?? TONE_ACCENT.paper);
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
	class="@container relative isolate aspect-[4/5] w-full overflow-hidden {photo
		? 'bg-ink text-white'
		: tone} {className}"
>
	{#if photo}
		<img
			src="/media/{coverId}"
			alt=""
			class="absolute inset-0 -z-10 size-full object-cover"
			style:object-position="{c.focus.x}% {c.focus.y}%"
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : undefined}
		/>
		{#if showText}
			<div
				class="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
			></div>
		{/if}
	{/if}

	{#if showText}
		<div class="flex h-full flex-col p-[8cqw] [overflow-wrap:anywhere] hyphens-auto">
			{#if c.template === 'quote'}
				<div class="mt-auto">
					<span aria-hidden="true" class="block font-serif text-[30cqw] leading-[0.5] {accent}">
						“
					</span>
					<p
						class="mt-[4cqw] font-serif leading-[1] tracking-tight text-balance italic"
						style:font-size="{size}cqw"
					>
						{headline}
					</p>
				</div>
				{#if c.caption}
					<p class="mt-[6cqw] text-[3.6cqw] font-bold tracking-wider uppercase">{c.caption}</p>
				{/if}
			{:else if c.template === 'list'}
				<p
					class="leading-[1] font-extrabold text-balance {date ? 'pr-[22cqw]' : ''}"
					style:font-size="{size}cqw"
				>
					{headline}
				</p>
				{#if c.caption}
					<p class="mt-[2cqw] text-[3.6cqw] font-semibold opacity-80">{c.caption}</p>
				{/if}
				<ol class="mt-auto">
					{#each c.items as item, i (i)}
						<li
							class="flex items-baseline gap-[3cqw] border-t border-current/25 py-[2.2cqw] text-[4.6cqw] leading-tight font-semibold"
						>
							<span class="w-[6cqw] shrink-0 text-[3.4cqw] font-extrabold tabular-nums {accent}">
								{String(i + 1).padStart(2, '0')}
							</span>
							<span class="min-w-0">{item}</span>
						</li>
					{/each}
				</ol>
			{:else}
				<p
					class="mt-auto leading-[0.88] font-extrabold tracking-[-0.01em] text-balance uppercase [font-stretch:75%]"
					style:font-size="{size}cqw"
				>
					{headline}
				</p>
				{#if c.caption}<p class="mt-[3cqw] text-[4cqw] font-semibold">{c.caption}</p>{/if}
			{/if}
		</div>
	{/if}

	{#if date}
		<div
			class="absolute top-[6cqw] right-[6cqw] flex rotate-6 flex-col items-center bg-white px-[3.5cqw] py-[2cqw] text-red shadow-lg"
		>
			<span class="text-[8cqw] leading-none font-black">{date.day}</span>
			<span class="text-[3cqw] font-bold uppercase">{date.month}</span>
		</div>
	{/if}
</div>
