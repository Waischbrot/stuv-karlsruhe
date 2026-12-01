<script lang="ts">
	import Feed from '#lib/components/site/Feed.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head><title>News | StuV Karlsruhe</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 py-12">
	<h1 class="mb-8 text-6xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-8xl">
		News
	</h1>
	<Feed entries={data.feed} />
</section>
