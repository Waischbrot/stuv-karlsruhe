<script lang="ts">
	import Countdown from './Countdown.svelte';
	import { formatDateTime } from '#lib/content/time.ts';
	import type { Entry } from '#lib/server/db/schema.ts';

	let { event }: { event: Entry } = $props();
	let started = $derived(event.startsAt! <= new Date());
</script>

<section class="relative overflow-hidden rounded-[2rem] bg-red p-6 text-white sm:p-10">
	<div aria-hidden="true" class="absolute -top-24 -right-24 size-72 rounded-full bg-white/10"></div>
	<p class="text-sm font-semibold">{started ? 'Läuft gerade' : 'Nächstes Event'}</p>
	<h2
		class="mt-1 text-4xl leading-[0.95] font-extrabold text-balance uppercase [font-stretch:75%] sm:text-6xl"
	>
		<a href="/posts/{event.slug}" class="hover:underline">{event.title}</a>
	</h2>
	<p class="mt-2 font-medium">
		{formatDateTime(event.startsAt!)}{event.location ? `, ${event.location}` : ''}
	</p>
	{#if !started}<div class="mt-6"><Countdown to={event.startsAt!} /></div>{/if}
	<div class="mt-6 flex flex-wrap gap-3">
		{#if event.ticketUrl}
			<a
				href={event.ticketUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="rounded-full bg-white px-6 py-3 font-bold text-red shadow-lg transition hover:scale-[1.03]"
			>
				Tickets
			</a>
		{/if}
		<a
			href="/posts/{event.slug}"
			class="rounded-full border border-white/70 px-6 py-3 font-bold hover:bg-white/10"
		>
			Details
		</a>
	</div>
</section>
