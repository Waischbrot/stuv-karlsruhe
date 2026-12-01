<script lang="ts">
	import EventHero from '#lib/components/site/EventHero.svelte';
	import Feed from '#lib/components/site/Feed.svelte';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let [next, ...later] = $derived(data.upcoming);
</script>

<svelte:head><title>Events | StuV Karlsruhe</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 py-12">
	<h1 class="mb-8 text-6xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-8xl">
		Events
	</h1>
	{#if next}
		<EventHero event={next} />
	{:else}
		<p class="rounded-3xl bg-white p-8 text-lg">
			Gerade ist nichts geplant. Folge uns auf <a
				class="font-bold text-red"
				href={site.instagram.url}
			>
				Instagram
			</a>, dann verpasst du nichts.
		</p>
	{/if}
	{#if later.length}
		<h2 class="mt-14 mb-6 text-3xl font-extrabold tracking-tight">Danach</h2>
		<Feed entries={later} />
	{/if}
	{#if data.past.length}
		<h2 class="mt-14 mb-6 text-3xl font-extrabold tracking-tight text-grey">Das war schön</h2>
		<div class="opacity-80"><Feed entries={data.past} /></div>
	{/if}
	<p class="mt-14 text-center">
		<a class="font-bold text-red hover:underline" href={site.tickets}>
			Alle Tickets im Ticketshop →
		</a>
	</p>
</section>
