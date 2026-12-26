<script lang="ts">
	import Countdown from './Countdown.svelte';
	import PostCard from './PostCard.svelte';
	import { formatDateTime } from '#lib/content/time.ts';
	import type { Entry } from '#lib/server/db/schema.ts';

	let { event, label = 'Nächstes Event' }: { event: Entry; label?: string } = $props();
	let started = $derived(event.startsAt! <= new Date());
</script>

<section
	class="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16"
>
	<a
		href="/posts/{event.slug}"
		class="mx-auto block w-full max-w-xs -rotate-2 transition hover:rotate-0 md:max-w-none"
	>
		<PostCard
			card={event.card}
			title={event.title}
			coverId={event.coverId}
			startsAt={event.startsAt}
			eager
			sizes="(min-width: 768px) 400px, 320px"
			class="shadow-2xl"
		/>
	</a>
	<div class="text-center md:text-left">
		<p class="font-hand text-3xl text-red">{started ? 'Läuft gerade' : label}</p>
		<h2
			class="mt-1 text-5xl leading-[0.9] font-extrabold text-balance uppercase [font-stretch:75%] sm:text-7xl"
		>
			<a href="/posts/{event.slug}" class="hover:text-red">{event.title}</a>
		</h2>
		<p class="mt-4 text-lg font-semibold text-grey">
			{formatDateTime(event.startsAt!)}{event.location ? `, ${event.location}` : ''}
		</p>
		{#if !started}<div class="mt-8"><Countdown to={event.startsAt!} /></div>{/if}
		<div class="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
			{#if event.ticketUrl}
				<a
					href={event.ticketUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="bg-red px-7 py-3.5 font-bold text-white transition hover:bg-ink"
				>
					Event-Tickets
				</a>
			{/if}
			<a
				href="/posts/{event.slug}"
				class="border-2 border-ink px-7 py-3 font-bold transition hover:bg-ink hover:text-white"
			>
				Details
			</a>
		</div>
	</div>
</section>
