<script lang="ts">
	import PostCard from '#lib/components/site/PostCard.svelte';
	import Countdown from '#lib/components/site/Countdown.svelte';
	import Prose from '#lib/components/site/Prose.svelte';
	import Gallery from '#lib/components/site/Gallery.svelte';
	import { formatDate, formatDateTime, formatTime } from '#lib/content/time.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let e = $derived(data.entry);
	let upcoming = $derived(e.kind === 'event' && e.startsAt && e.startsAt > new Date());
</script>

<svelte:head>
	<title>{e.title} | StuV Karlsruhe</title>
	{#if e.excerpt}<meta name="description" content={e.excerpt} />{/if}
	<meta property="og:title" content={e.title} />
	{#if e.coverId}<meta property="og:image" content="/media/{e.coverId}" />{/if}
</svelte:head>

<article
	class="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12"
>
	<div class="md:sticky md:top-24 md:self-start">
		<PostCard
			card={e.card}
			title={e.title}
			coverId={e.coverId}
			startsAt={e.kind === 'event' ? e.startsAt : null}
			class="shadow-xl"
		/>
	</div>
	<div>
		{#if !e.publishedAt}<p
				class="mb-4 inline-block rounded-full bg-ink px-3 py-1 text-sm font-bold text-white"
			>
				Entwurf, nur für Eingeloggte sichtbar
			</p>{/if}
		<h1 class="text-4xl leading-[0.95] font-extrabold tracking-tight text-balance sm:text-6xl">
			{e.title}
		</h1>
		{#if e.kind === 'event' && e.startsAt}
			<dl class="mt-6 grid gap-1 border-y-2 border-ink py-4 text-lg font-semibold">
				<div>
					<dt class="sr-only">Wann</dt>
					<dd>{formatDateTime(e.startsAt)}{e.endsAt ? ` bis ${formatTime(e.endsAt)} Uhr` : ''}</dd>
				</div>
				{#if e.location}<div>
						<dt class="sr-only">Wo</dt>
						<dd class="text-grey">{e.location}</dd>
					</div>{/if}
			</dl>
			{#if upcoming}<div class="mt-4 rounded-3xl bg-red p-4 text-white">
					<Countdown to={e.startsAt} />
				</div>{/if}
			{#if e.ticketUrl && upcoming}
				<a
					href={e.ticketUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-4 flex justify-center rounded-full bg-ink px-6 py-4 text-lg font-bold text-white transition hover:bg-red"
				>
					Event-Tickets kaufen →
				</a>
			{/if}
		{:else if e.publishedAt}
			<p class="mt-4 text-sm font-semibold text-grey">{formatDate(e.publishedAt)}</p>
		{/if}
		{#if e.excerpt}<p class="mt-6 text-xl font-medium text-balance">{e.excerpt}</p>{/if}
		{#if e.body}<Prose source={e.body} class="mt-6" />{/if}
	</div>
</article>

{#if e.gallery.length}
	<section class="mx-auto max-w-6xl px-4 pb-10">
		<h2 class="mb-6 text-center text-4xl font-extrabold uppercase [font-stretch:75%] sm:text-6xl">
			Galerie
		</h2>
		<Gallery images={e.gallery} />
	</section>
{/if}
