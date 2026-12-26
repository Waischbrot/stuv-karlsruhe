<!-- Home news as a pinboard: newest post big, the rest smaller and slightly tilted. -->
<script lang="ts">
	import FeedItem from './FeedItem.svelte';
	import type { FeedEntry } from '#lib/content/card-layout.ts';

	let { entries }: { entries: (FeedEntry & { id: string })[] } = $props();
	const tilt = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0', '-rotate-1'];
</script>

<ul class="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8">
	{#each entries as e, i (e.id)}
		<li class="min-w-0 {i === 0 ? 'col-span-2 md:row-span-2' : ''}">
			<FeedItem
				entry={e}
				large={i === 0}
				eager={i < 2}
				sizes={i === 0 ? '(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw' : undefined}
				cardClass={tilt[i % tilt.length]}
			/>
		</li>
	{/each}
</ul>
