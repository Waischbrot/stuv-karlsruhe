<!-- Home news as a pinboard: newest post big, the rest smaller and slightly tilted. -->
<script lang="ts">
	import PostCard from './PostCard.svelte';
	import { formatDate } from '#lib/content/time.ts';
	import type { Entry } from '#lib/server/db/schema.ts';

	let { entries }: { entries: Entry[] } = $props();
	const tilt = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0', '-rotate-1'];
</script>

<ul class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8">
	{#each entries as e, i (e.id)}
		<li class={i === 0 ? 'col-span-2 md:row-span-2' : ''}>
			<a href="/posts/{e.slug}" class="group block">
				<div
					class="relative transition duration-200 group-hover:-translate-y-1 group-hover:rotate-0 {tilt[
						i % tilt.length
					]}"
				>
					<PostCard
						card={e.card}
						title={e.title}
						coverId={e.coverId}
						startsAt={e.kind === 'event' ? e.startsAt : null}
						class="shadow-lg transition group-hover:shadow-2xl"
					/>
					{#if i === 0}
						<span class="absolute -top-5 -left-2 rotate-[-8deg] font-hand text-3xl text-red">
							neu!
						</span>
					{/if}
					{#if e.gallery.length}
						<span
							class="absolute -right-2 -bottom-4 rotate-6 bg-ink px-2 py-0.5 font-hand text-lg text-white"
						>
							{e.gallery.length} Fotos
						</span>
					{/if}
				</div>
				<p class="mt-4 leading-tight font-bold group-hover:text-red {i === 0 ? 'text-2xl' : ''}">
					{e.title}
				</p>
				{#if e.publishedAt}<p class="text-sm text-grey">{formatDate(e.publishedAt)}</p>{/if}
			</a>
		</li>
	{/each}
</ul>
