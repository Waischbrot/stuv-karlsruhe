<script lang="ts">
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import ProductFields from './ProductFields.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let uploading = $state(false);

	$effect(() => {
		if (form?.error) toast.error(form.error);
		else if (form?.saved) toast.success('Gespeichert');
	});
</script>

<svelte:head><title>Merch | Studio</title></svelte:head>

<h1 class="text-3xl font-extrabold tracking-tight">Merch</h1>
<p class="mt-1 text-sm text-grey">
	Pro Farbe ein Foto hochladen. Die Seite zeigt die erste Farbe zuerst, Besucher können umschalten.
</p>

<section class="mt-8 rounded-2xl bg-white p-5">
	<h2 class="mb-4 font-extrabold">Neues Produkt</h2>
	<form method="POST" action="?/create" use:enhance>
		<ProductFields bind:uploading />
		<Button type="submit" class="mt-4" disabled={uploading}>Anlegen</Button>
	</form>
</section>

<section class="mt-8 grid gap-4">
	{#each data.products as p (p.id)}
		<form
			method="POST"
			action="?/save"
			class="rounded-2xl bg-white p-5"
			use:enhance={() =>
				async ({ update }) =>
					update({ reset: false })}
		>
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
