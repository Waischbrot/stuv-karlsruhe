<script lang="ts">
	import Prose from './Prose.svelte';
	let { title, source }: { title: string; source: string } = $props();
</script>

<svelte:head>
	<title>{title} | StuV Karlsruhe</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="mx-auto max-w-3xl px-4 py-12">
	<h1 class="mb-8 text-5xl font-extrabold tracking-tight break-words hyphens-auto sm:text-7xl">
		{title}
	</h1>
	<Prose {source} class="prose-base" />
</div>
