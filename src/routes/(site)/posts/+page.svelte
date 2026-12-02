<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import FeedItem from '#lib/components/site/FeedItem.svelte';
	import PostCard from '#lib/components/site/PostCard.svelte';
	import { formatDate, formatDateTime } from '#lib/content/time.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let [lead, ...rest] = $derived(data.feed);
</script>

<Seo
	title="News und Events"
	description="Neuigkeiten, Partys und Events der Studierendenvertretung der DHBW Karlsruhe."
/>

<section class="mx-auto max-w-6xl px-4 py-12">
	<h1 class="text-center text-6xl font-extrabold uppercase [font-stretch:75%] sm:text-8xl">News</h1>

	{#if lead}
		<a
			href="/posts/{lead.slug}"
			class="group mt-12 grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14"
		>
			<div class="mx-auto w-full max-w-sm -rotate-1 transition group-hover:rotate-0 md:max-w-none">
				<PostCard
					card={lead.card}
					title={lead.title}
					coverId={lead.coverId}
					startsAt={lead.kind === 'event' ? lead.startsAt : null}
					eager
					class="shadow-xl transition group-hover:shadow-2xl"
				/>
			</div>
			<div class="min-w-0">
				<p class="text-sm font-semibold {lead.kind === 'event' ? 'text-red' : 'text-grey'}">
					{#if lead.kind === 'event' && lead.startsAt}
						Event, {formatDateTime(lead.startsAt)}
					{:else if lead.publishedAt}
						{formatDate(lead.publishedAt)}
					{/if}
				</p>
				<h2
					class="mt-2 text-5xl leading-[0.9] font-extrabold text-balance [overflow-wrap:anywhere] uppercase [font-stretch:75%] group-hover:text-red sm:text-6xl"
				>
					{lead.title}
				</h2>
				{#if lead.excerpt}<p class="mt-4 max-w-xl text-lg text-grey">{lead.excerpt}</p>{/if}
				<p class="mt-6 font-hand text-3xl text-red group-hover:underline">weiterlesen</p>
			</div>
		</a>

		{#if rest.length}
			<ul class="mt-20 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-3">
				{#each rest as e (e.id)}
					<li class="min-w-0"><FeedItem entry={e} /></li>
				{/each}
			</ul>
		{/if}
	{:else}
		<p class="mt-16 text-center text-grey">Noch keine News.</p>
	{/if}
</section>
