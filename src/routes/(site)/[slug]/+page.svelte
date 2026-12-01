<script lang="ts">
	import Prose from '#lib/components/site/Prose.svelte';
	import { TONE_CLASSES } from '#lib/content/tones.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let p = $derived(data.page);
</script>

<svelte:head>
	<title>{p.title} | StuV Karlsruhe</title>
	{#if p.excerpt}<meta name="description" content={p.excerpt} />{/if}
</svelte:head>

<header class="mx-auto max-w-6xl px-4 pt-10">
	<div
		class="rounded-[2rem] px-6 py-12 sm:px-12 sm:py-16 {TONE_CLASSES[p.card.tone] ??
			TONE_CLASSES.paper}"
	>
		<h1
			class="text-5xl leading-[0.9] font-extrabold tracking-tight text-balance uppercase [font-stretch:75%] sm:text-8xl"
		>
			{p.title}
		</h1>
		{#if p.excerpt}<p class="mt-4 max-w-2xl text-lg font-medium opacity-85">{p.excerpt}</p>{/if}
	</div>
</header>
<div class="mx-auto max-w-3xl px-4 py-12"><Prose source={p.body} /></div>
