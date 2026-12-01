<script lang="ts">
	import PostCard from './PostCard.svelte';
	import type { Entry } from '#lib/server/db/schema.ts';

	let {
		entries
	}: { entries: Pick<Entry, 'slug' | 'title' | 'card' | 'coverId' | 'startsAt' | 'kind'>[] } =
		$props();
</script>

<ul class="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
	{#each entries as e (e.slug)}
		<li>
			<a
				href="/posts/{e.slug}"
				class="group block transition duration-300 hover:-translate-y-1 hover:rotate-[-0.6deg]"
				aria-label={e.title}
			>
				<PostCard
					card={e.card}
					title={e.title}
					coverId={e.coverId}
					startsAt={e.kind === 'event' ? e.startsAt : null}
					class="shadow-sm transition group-hover:shadow-xl"
				/>
			</a>
		</li>
	{/each}
</ul>
