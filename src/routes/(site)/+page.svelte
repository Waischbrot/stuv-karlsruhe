<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import NextEvent from '#lib/components/site/NextEvent.svelte';
	import NewsBoard from '#lib/components/site/NewsBoard.svelte';
	import InstagramFeed from '#lib/components/site/InstagramFeed.svelte';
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

<Hero />

{#if data.event}
	<div class="mt-20"><NextEvent event={data.event} /></div>
{/if}

<section class="mx-auto mt-28 max-w-6xl px-4">
	<h2 class="mb-12 text-center text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
		News
	</h2>
	{#if data.feed.length}
		<NewsBoard entries={data.feed} />
		<p class="mt-12 text-center">
			<a href="/posts" class="font-hand text-3xl text-red hover:underline">alle News ansehen</a>
		</p>
	{:else}
		<p class="text-center text-grey">Noch keine News.</p>
	{/if}
</section>

{#if data.guide.length}
	<section class="mx-auto mt-28 max-w-6xl px-4">
		<div class="text-center">
			<h2 class="text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">Studi-Guide</h2>
			<p class="mt-2 font-hand text-3xl text-red">alles, was du im Studium brauchst</p>
		</div>
		<ol class="mt-10 grid gap-x-10 border-t-2 border-ink sm:grid-cols-2">
			{#each data.guide as topic, i (topic.href)}
				<li class="border-b border-ink/15">
					<a href={topic.href} class="group flex items-baseline gap-5 py-5">
						<span class="font-hand text-3xl text-red">{String(i + 1).padStart(2, '0')}</span>
						<span
							class="flex-1 text-2xl font-extrabold uppercase [font-stretch:75%] transition group-hover:text-red sm:text-3xl"
						>
							{topic.title}
						</span>
						<span aria-hidden="true" class="text-2xl text-red transition group-hover:translate-x-1">
							→
						</span>
					</a>
				</li>
			{/each}
		</ol>
	</section>
{/if}

{#await data.instagram then posts}
	<InstagramFeed {posts} />
{/await}

{#if data.pages.length}
	<section class="mx-auto mt-28 max-w-4xl px-4">
		<h2 class="mb-6 text-center text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
			Mehr von uns
		</h2>
		<ul class="border-t-2 border-ink">
			{#each [{ slug: 'merch', title: 'Merch', excerpt: 'Hoodies und Shirts mit Karlsruhe-Print.' }, { slug: 'hochschulsport', title: 'Hochschulsport', excerpt: 'Trainings, Zeiten und die WhatsApp-Gruppe.' }, ...data.pages] as p (p.slug)}
				<li class="border-b border-ink/15">
					<a href="/{p.slug}" class="group flex items-baseline justify-between gap-6 py-5">
						<span>
							<span
								class="block text-3xl font-extrabold uppercase [font-stretch:75%] transition group-hover:text-red sm:text-4xl"
							>
								{p.title}
							</span>
							<span class="mt-1 block text-grey">{p.excerpt}</span>
						</span>
						<span aria-hidden="true" class="text-3xl text-red transition group-hover:translate-x-1">
							→
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}
