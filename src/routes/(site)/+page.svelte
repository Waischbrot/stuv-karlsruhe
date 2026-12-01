<script lang="ts">
	import Hero from '#lib/components/site/Hero.svelte';
	import NextEvent from '#lib/components/site/NextEvent.svelte';
	import Feed from '#lib/components/site/Feed.svelte';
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

<section class="mx-auto mt-24 max-w-6xl px-4">
	<h2 class="mb-10 text-center text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
		News
	</h2>
	{#if data.feed.length}
		<Feed entries={data.feed} />
		<p class="mt-8 text-center">
			<a href="/posts" class="font-hand text-3xl text-red hover:underline">alle Posts ansehen</a>
		</p>
	{:else}
		<p class="text-center text-grey">Noch keine Posts.</p>
	{/if}
</section>

{#if data.pages.length}
	<section class="mx-auto mt-24 max-w-4xl px-4">
		<h2 class="mb-6 text-center text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
			Infos
		</h2>
		<ul class="border-t-2 border-ink">
			{#each data.pages as p (p.slug)}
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
