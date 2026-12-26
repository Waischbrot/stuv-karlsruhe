<script lang="ts">
	import EntryArticle from '#lib/components/site/EntryArticle.svelte';
	import FeedItem from '#lib/components/site/FeedItem.svelte';
	import Seo from '#lib/components/site/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let e = $derived(data.entry);
	/** Link preview: card photo, else the first image in the text. */
	let image = $derived(e.coverId ?? /\/media\/([0-9a-f-]{36})/.exec(e.body)?.[1] ?? null);
</script>

<Seo
	title={e.title}
	description={e.excerpt}
	image={image ? `/media/${image}` : undefined}
	type="article"
	published={e.publishedAt}
	event={e.kind === 'event' && e.startsAt
		? { startsAt: e.startsAt, endsAt: e.endsAt, location: e.location, ticketUrl: e.ticketUrl }
		: undefined}
/>

<EntryArticle entry={e} />

{#if data.more.length}
	<section class="mx-auto mt-8 max-w-6xl border-t-2 border-ink px-4 pt-12">
		<h2 class="text-center text-4xl font-extrabold uppercase [font-stretch:75%] sm:text-5xl">
			Mehr News
		</h2>
		<ul class="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-3">
			{#each data.more as m, i (m.id)}
				<li class="min-w-0 {i === 2 ? 'hidden lg:block' : ''}">
					<FeedItem entry={m} sizes="(min-width: 1024px) 360px, 50vw" />
				</li>
			{/each}
		</ul>
	</section>
{/if}
