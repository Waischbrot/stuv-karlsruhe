<script lang="ts">
	import { page } from '$app/state';
	import Seo from '#lib/components/site/Seo.svelte';
	import Hero from '#lib/components/site/Hero.svelte';
	import NextEvent from '#lib/components/site/NextEvent.svelte';
	import NewsBoard from '#lib/components/site/NewsBoard.svelte';
	import InstagramFeed from '#lib/components/site/InstagramFeed.svelte';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** Who we are, for Google's knowledge panel and AI answers. */
	let schema = $derived.by(() => {
		const url = page.url.origin;
		return [
			{
				'@context': 'https://schema.org',
				'@type': 'Organization',
				'@id': `${url}/#org`,
				name: site.longName,
				alternateName: [site.name, 'StuV DHBW Karlsruhe', 'Studierendenvertretung Karlsruhe'],
				description: site.description,
				url,
				logo: `${url}/icon-512.png`,
				email: site.email,
				address: {
					'@type': 'PostalAddress',
					streetAddress: 'Erzbergerstraße 121',
					postalCode: '76133',
					addressLocality: 'Karlsruhe',
					addressCountry: 'DE'
				},
				parentOrganization: {
					'@type': 'CollegeOrUniversity',
					name: 'Duale Hochschule Baden-Württemberg Karlsruhe',
					url: 'https://www.karlsruhe.dhbw.de/'
				},
				sameAs: [site.instagram.url]
			},
			{
				'@context': 'https://schema.org',
				'@type': 'WebSite',
				name: site.name,
				url,
				inLanguage: 'de-DE',
				publisher: { '@id': `${url}/#org` }
			}
		];
	});
</script>

<Seo {schema} />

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
