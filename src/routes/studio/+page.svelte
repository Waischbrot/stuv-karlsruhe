<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import PostCard from '#lib/components/site/PostCard.svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { KIND_LABELS } from '#lib/content/entry.ts';
	import { formatDate } from '#lib/content/time.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const filters = [
		{ kind: undefined, label: 'Alle' },
		{ kind: 'post', label: 'Posts' },
		{ kind: 'event', label: 'Events' },
		{ kind: 'page', label: 'Infoseiten' }
	] as const;

	// Deleting an entry redirects here with ?deleted: toast once, then drop the flag.
	onMount(() => {
		if (!page.url.searchParams.has('deleted')) return;
		toast.success('Gelöscht');
		const url = new URL(page.url.href);
		url.searchParams.delete('deleted');
		void replaceState(url, page.state);
	});
</script>

<svelte:head><title>Studio | StuV Karlsruhe</title></svelte:head>

<div class="flex flex-wrap items-center justify-between gap-3">
	<h1 class="text-3xl font-extrabold tracking-tight">Inhalte</h1>
	<div class="flex gap-2">
		<a
			href="/studio/neu?kind=post"
			class="rounded-full bg-red px-4 py-2 text-sm font-bold text-white hover:bg-red/90"
		>
			+ Post
		</a>
		<a
			href="/studio/neu?kind=event"
			class="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink/85"
		>
			+ Event
		</a>
	</div>
</div>

<nav class="mt-6 flex gap-1 overflow-x-auto">
	{#each filters as f (f.label)}
		<a
			href={f.kind ? `?kind=${f.kind}` : '/studio'}
			data-sveltekit-replacestate
			class="rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap {data.kind === f.kind
				? 'bg-white shadow-sm'
				: 'text-grey hover:text-ink'}"
		>
			{f.label}
		</a>
	{/each}
</nav>

<ul class="mt-4 grid gap-2">
	{#each data.entries as e (e.id)}
		<li>
			<a
				href="/studio/{e.id}"
				class="flex items-center gap-4 rounded-2xl bg-white p-3 transition hover:shadow-md"
			>
				<div class="w-14 shrink-0">
					<PostCard card={e.card} title={e.title} coverId={e.coverId} />
				</div>
				<div class="min-w-0 flex-1">
					<p class="truncate font-bold">{e.title}</p>
					<p class="text-sm text-grey">
						{KIND_LABELS[e.kind]} · {e.kind === 'event' && e.startsAt
							? formatDate(e.startsAt)
							: `geändert ${formatDate(e.updatedAt)}`}
					</p>
				</div>
				{#if e.pinned}<Badge variant="secondary">📌</Badge>{/if}
				<Badge variant={e.publishedAt ? 'default' : 'outline'}>
					{e.publishedAt ? 'Live' : 'Entwurf'}
				</Badge>
			</a>
		</li>
	{:else}
		<li class="rounded-2xl bg-white p-8 text-center text-grey">
			Noch nichts hier. Leg los mit „+ Post“.
		</li>
	{/each}
</ul>
