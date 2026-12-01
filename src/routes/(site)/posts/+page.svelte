<script lang="ts">
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import Feed from '#lib/components/site/Feed.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head><title>News | StuV Karlsruhe</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 py-12">
	<Krokki pose={pickPose('megafon', 'megaphone')} class="mx-auto -mb-4 w-28 -rotate-3 sm:w-36" />
	<h1 class="mb-14 text-center text-6xl font-extrabold uppercase [font-stretch:75%] sm:text-8xl">
		News
	</h1>
	<Feed entries={data.feed} />
</section>
