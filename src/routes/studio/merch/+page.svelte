<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import ProductFields from './ProductFields.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let uploading = $state(false);
	/** Bumped after "Anlegen" so the new-product fields start empty again. */
	let createdCount = $state(0);

	const failed = (result: { type: string; data?: Record<string, unknown> }) => {
		if (result.type === 'failure')
			toast.error(typeof result.data?.error === 'string' ? result.data.error : 'Fehlgeschlagen');
	};

	const onCreate: SubmitFunction = () => {
		return async ({ result, update }) => {
			await update();
			if (result.type === 'success') {
				createdCount++;
				toast.success('Angelegt');
			} else failed(result);
		};
	};

	const onSave: SubmitFunction = ({ action }) => {
		const deleting = action.search.includes('delete');
		return async ({ result, update }) => {
			await update({ reset: false });
			if (result.type === 'success') toast.success(deleting ? 'Gelöscht' : 'Gespeichert');
			else failed(result);
		};
	};
</script>

<svelte:head><title>Merch | Studio</title></svelte:head>

<h1 class="text-3xl font-extrabold tracking-tight">Merch</h1>
<p class="mt-1 text-sm text-grey">
	Pro Farbe ein Foto hochladen. Die Seite zeigt die erste Farbe zuerst, Besucher können umschalten.
</p>

<section class="mt-8 rounded-2xl bg-white p-5">
	<h2 class="mb-4 font-extrabold">Neues Produkt</h2>
	<form method="POST" action="?/create" use:enhance={onCreate}>
		{#key createdCount}
			<ProductFields bind:uploading />
		{/key}
		<Button type="submit" class="mt-4" disabled={uploading}>Anlegen</Button>
	</form>
</section>

<section class="mt-8 grid gap-4">
	{#each data.products as p (p.id)}
		<form method="POST" action="?/save" class="rounded-2xl bg-white p-5" use:enhance={onSave}>
			<input type="hidden" name="id" value={p.id} />
			<ProductFields product={p} bind:uploading />
			<div class="mt-4 flex gap-2">
				<Button type="submit" size="sm" disabled={uploading}>Speichern</Button>
				<Button
					type="submit"
					size="sm"
					variant="ghost"
					formaction="?/delete"
					formnovalidate
					onclick={(e: MouseEvent) => {
						if (!confirm(`${p.name} löschen?`)) e.preventDefault();
					}}
				>
					Löschen
				</Button>
			</div>
		</form>
	{:else}
		<p class="text-sm text-grey">Noch keine Produkte.</p>
	{/each}
</section>
