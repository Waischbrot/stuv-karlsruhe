<script lang="ts">
	import Krokki from '#lib/components/site/Krokki.svelte';
	import NextEvent from '#lib/components/site/NextEvent.svelte';
	import Feed from '#lib/components/site/Feed.svelte';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let [next, ...later] = $derived(data.upcoming);
</script>

<svelte:head><title>Events | StuV Karlsruhe</title></svelte:head>

<h1
	class="mt-14 mb-14 text-center text-6xl font-extrabold uppercase [font-stretch:75%] sm:text-8xl"
>
	Events
</h1>
{#if next}
	<NextEvent event={next} />
{:else}
	<Krokki pose="party" class="mx-auto mb-6 w-40 sm:w-48" />
	<p class="px-4 text-center text-lg">
		Gerade ist nichts geplant. Neue Events kündigen wir auf <a
			class="font-bold text-red"
			href={site.instagram.url}
		>
			Instagram
		</a> an.
	</p>
{/if}
<div class="mx-auto max-w-6xl px-4">
	{#if later.length}
		<h2 class="mt-24 mb-8 text-center text-4xl font-extrabold uppercase [font-stretch:75%]">
			Weitere Events
		</h2>
		<Feed entries={later} />
	{/if}
	{#if data.past.length}
		<h2
			class="mt-24 mb-8 text-center text-4xl font-extrabold text-grey uppercase [font-stretch:75%]"
		>
			Vergangene Events
		</h2>
		<div class="opacity-75"><Feed entries={data.past} /></div>
	{/if}
	<Krokki pose="ticket" class="mx-auto mt-20 w-32 -rotate-3 sm:w-40" />
	<p class="mt-4 text-center">
		<a class="font-hand text-3xl text-red hover:underline" href={site.tickets}>
			zu den Event-Tickets
		</a>
	</p>
</div>
