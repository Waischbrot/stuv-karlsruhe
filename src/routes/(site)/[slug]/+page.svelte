<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import Prose from '#lib/components/site/Prose.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let p = $derived(data.page);
	let image = $derived(p.coverId ? `/media/${p.coverId}` : null);
</script>

<Seo
	title={p.title}
	description={p.excerpt}
	image={p.coverId ? `/media/${p.coverId}` : undefined}
/>

<header class="relative mx-auto max-w-5xl px-4 pt-14 text-center">
	{#if site.pageMascot[p.slug]}
		<Krokki
			pose={pickPose(...site.pageMascot[p.slug])}
			class="mx-auto -mt-6 mb-4 w-24 rotate-6 lg:absolute lg:top-6 lg:right-4 lg:m-0 lg:w-36"
		/>
	{/if}
	<h1
		class="text-6xl leading-[0.88] font-extrabold text-balance uppercase [font-stretch:75%] sm:text-8xl"
	>
		{p.title}
	</h1>
	{#if p.excerpt}<p class="mx-auto mt-4 max-w-2xl text-lg text-grey">{p.excerpt}</p>{/if}
</header>
{#if image}
	<figure class="relative mx-auto mt-10 max-w-5xl px-4">
		<img src={image} alt="" class="aspect-[16/9] w-full object-cover" loading="lazy" />
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-y-3 right-7 left-7 border border-white/80"
		></div>
	</figure>
{/if}
<div class="mx-auto max-w-3xl px-4 py-12"><Prose source={p.body} /></div>
