<script lang="ts">
	import EntryArticle from '#lib/components/site/EntryArticle.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let e = $derived(data.entry);
</script>

<svelte:head>
	<title>{e.title} | StuV Karlsruhe</title>
	{#if e.excerpt}<meta name="description" content={e.excerpt} />{/if}
	<meta property="og:title" content={e.title} />
	{#if e.coverId}<meta property="og:image" content="/media/{e.coverId}" />{/if}
</svelte:head>

<EntryArticle entry={e} />
