<!--
  Article page of a post or event: title centred on top, date or event facts below,
  then the Markdown body with images in between (click opens them large).
  The post card is only the thumbnail in lists and does not appear here.
  Used by the public page and the editor preview.
-->
<script lang="ts">
	import Countdown from './Countdown.svelte';
	import Prose from './Prose.svelte';
	import Lightbox from './Lightbox.svelte';
	import type { EntryKind } from '#lib/content/entry.ts';
	import { formatDate, formatDateTime, formatTime } from '#lib/content/time.ts';

	export type ArticleData = {
		kind: EntryKind;
		slug?: string;
		title: string;
		excerpt: string;
		body: string;
		startsAt: Date | null;
		endsAt: Date | null;
		location: string;
		ticketUrl: string | null;
		publishedAt: Date | null;
	};

	let { entry: e }: { entry: ArticleData } = $props();
	let isEvent = $derived(e.kind === 'event' && e.startsAt);
	let upcoming = $derived(isEvent && e.startsAt! > new Date());
</script>

<article class="mx-auto max-w-3xl px-4 pt-8 pb-12">
	<a href="/posts" class="font-hand text-2xl text-red hover:underline">← alle News</a>

	<header class="mt-8 text-center">
		{#if !e.publishedAt}
			<p class="mb-6 inline-block bg-ink px-3 py-1 text-sm font-bold text-white">
				Entwurf, nur für Eingeloggte sichtbar
			</p>
		{/if}
		<h1
			class="text-5xl leading-[0.9] font-extrabold text-balance [overflow-wrap:anywhere] hyphens-auto uppercase [font-stretch:75%] sm:text-7xl md:text-8xl"
		>
			{e.title}
		</h1>

		{#if isEvent}
			<p class="mt-6 text-lg font-semibold">
				{formatDateTime(e.startsAt!)}{e.endsAt ? ` bis ${formatTime(e.endsAt)} Uhr` : ''}
			</p>
			{#if e.location}<p class="text-lg text-grey">{e.location}</p>{/if}
			{#if upcoming}
				<div class="mt-8"><Countdown to={e.startsAt!} centered /></div>
				<div class="mt-8 flex flex-wrap justify-center gap-3">
					{#if e.ticketUrl}
						<a
							href={e.ticketUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="bg-red px-7 py-3.5 font-bold text-white transition hover:bg-ink"
						>
							Event-Tickets ↗
						</a>
					{/if}
					{#if e.slug}
						<a
							href="/posts/{e.slug}/kalender.ics"
							class="border-2 border-ink px-7 py-3 font-bold transition hover:bg-ink hover:text-white"
							data-sveltekit-reload
						>
							In den Kalender
						</a>
					{/if}
				</div>
			{/if}
		{:else if e.publishedAt}
			<p class="mt-5 text-grey">{formatDate(e.publishedAt)}</p>
		{/if}

		{#if e.excerpt}
			<p class="mx-auto mt-8 max-w-2xl text-xl font-medium text-balance">{e.excerpt}</p>
		{/if}
	</header>

	{#if e.body}
		<div class="mt-10 border-t-2 border-ink pt-10">
			<Lightbox><Prose source={e.body} /></Lightbox>
		</div>
	{/if}
</article>
