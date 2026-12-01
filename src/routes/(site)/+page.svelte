<script lang="ts">
	import EventHero from '#lib/components/site/EventHero.svelte';
	import Feed from '#lib/components/site/Feed.svelte';
	import { TONE_CLASSES } from '#lib/content/tones.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{site.name} | {site.tagline}</title>
	<meta
		name="description"
		content="Events, News und Infos der Studierendenvertretung der DHBW Karlsruhe."
	/>
</svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:pt-16">
	<h1
		class="text-[clamp(2.75rem,11vw,7.5rem)] leading-[0.88] font-extrabold tracking-[-0.015em] uppercase [font-stretch:80%]"
	>
		Wir sind die <span class="text-red">StuV</span> der DHBW Karlsruhe
	</h1>
	<div class="mt-8 flex flex-wrap items-center gap-3">
		<span class="-rotate-2 rounded-full bg-pink px-5 py-2.5 font-bold text-red shadow-sm">
			{site.meeting.label} · {site.meeting.room} · {site.meeting.day} · {site.meeting.time}
		</span>
		<a
			href="/ueber-uns#mitmachen"
			class="rounded-full px-5 py-2.5 font-bold underline underline-offset-4 hover:text-red"
		>
			Komm vorbei →
		</a>
	</div>
</section>

{#if data.event}
	<div class="mx-auto max-w-6xl px-4"><EventHero event={data.event} /></div>
{/if}

<section class="mx-auto mt-16 max-w-6xl px-4">
	<div class="mb-6 flex items-end justify-between">
		<h2 class="text-4xl font-extrabold tracking-tight">News</h2>
		<a href="/posts" class="font-bold text-red hover:underline">Alle →</a>
	</div>
	{#if data.feed.length}
		<Feed entries={data.feed} />
	{:else}
		<p class="rounded-3xl bg-white p-8 text-grey">Noch keine Posts.</p>
	{/if}
</section>

{#if data.pages.length}
	<section class="mx-auto mt-16 max-w-6xl px-4">
		<h2 class="mb-6 text-4xl font-extrabold tracking-tight">Infos</h2>
		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.pages as p (p.slug)}
				<li>
					<a
						href="/{p.slug}"
						class="flex h-full flex-col rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-xl {TONE_CLASSES[
							p.card.tone
						] ?? TONE_CLASSES.paper}"
					>
						<span class="text-2xl font-extrabold tracking-tight">{p.title}</span>
						<span class="mt-2 text-sm opacity-80">{p.excerpt}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}
