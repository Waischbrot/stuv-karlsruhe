<script lang="ts">
	import BrandIcon from './BrandIcon.svelte';
	import { site } from '#lib/site.ts';
	import type { InstagramPost } from '#lib/server/services/instagram.ts';

	let { posts }: { posts: InstagramPost[] } = $props();
</script>

{#if posts.length}
	<section class="mx-auto mt-28 max-w-6xl px-4">
		<div class="mb-8 text-center">
			<h2 class="text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
				Auf Instagram
			</h2>
			<a
				href={site.instagram.url}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1 font-hand text-3xl text-red hover:underline"
			>
				<BrandIcon name="instagram" class="size-6" />{site.instagram.handle.slice(1)}
			</a>
		</div>
		<ul class="grid grid-cols-2 gap-1 sm:grid-cols-4">
			{#each posts as post (post.id)}
				<li>
					<a
						href={post.permalink.startsWith('https://www.instagram.com/')
							? post.permalink
							: site.instagram.url}
						target="_blank"
						rel="noopener noreferrer"
						class="group relative block aspect-square overflow-hidden"
						aria-label={post.caption.slice(0, 80) || 'Instagram-Post'}
					>
						<img
							src={post.image}
							alt=""
							loading="lazy"
							class="size-full object-cover transition duration-300 group-hover:scale-105"
						/>
						<span class="absolute inset-0 bg-red/0 transition group-hover:bg-red/20"></span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}
