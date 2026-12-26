<!--
  One post or event in a list: card plus a short meta line. The title is printed
  only when the card does not already show it.
-->
<script lang="ts">
	import PostCard from './PostCard.svelte';
	import { cardShowsTitle, type FeedEntry } from '#lib/content/card-layout.ts';
	import { formatDate, formatShortDate } from '#lib/content/time.ts';

	type Props = {
		entry: FeedEntry;
		/** null renders a non-clickable preview (editor). */
		href?: string | null;
		large?: boolean;
		eager?: boolean;
		/** Passed to PostCard for srcset. */
		sizes?: string;
		/** Extra classes on the card wrapper, e.g. a tilt. */
		cardClass?: string;
	};
	let {
		entry: e,
		href = `/posts/${e.slug}`,
		large = false,
		eager = false,
		sizes,
		cardClass = ''
	}: Props = $props();

	let isEvent = $derived(e.kind === 'event' && e.startsAt);
	let showTitle = $derived(!cardShowsTitle(e.card, e.title));
	let meta = $derived(
		isEvent
			? `Event am ${formatShortDate(e.startsAt!)}`
			: e.publishedAt
				? formatDate(e.publishedAt)
				: 'Entwurf'
	);
</script>

<svelte:element
	this={href ? 'a' : 'div'}
	{href}
	class="group block min-w-0"
	aria-label={href ? e.title : undefined}
>
	<div class="transition duration-300 group-hover:-translate-y-1 group-hover:rotate-0 {cardClass}">
		<PostCard
			card={e.card}
			title={e.title}
			coverId={e.coverId}
			startsAt={isEvent ? e.startsAt : null}
			{eager}
			{sizes}
			class="shadow-md transition duration-300 group-hover:shadow-2xl"
		/>
	</div>
	<p class="mt-4 text-sm font-semibold {isEvent ? 'text-red' : 'text-grey'}">{meta}</p>
	{#if showTitle}
		<p
			class="mt-1 line-clamp-2 leading-tight font-bold [overflow-wrap:anywhere] group-hover:text-red {large
				? 'text-2xl'
				: 'text-lg'}"
		>
			{e.title}
		</p>
	{/if}
</svelte:element>
