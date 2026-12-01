<script lang="ts">
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let uploading = $state(false);
	let newImage = $state('');
	let images = $state<Record<string, string>>({});

	$effect(() => {
		if (form?.error) toast.error(form.error);
		else if (form && 'saved' in form) toast.success('Gespeichert');
	});

	const cents = (n: number) => (n / 100).toFixed(2).replace('.', ',');

	async function upload(file: File | undefined): Promise<string | undefined> {
		if (!file) return;
		uploading = true;
		try {
			const body = new FormData();
			body.set('file', file);
			const res = await fetch('/studio/upload', { method: 'POST', body });
			const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
			if (!res.ok || !json.id) throw new Error(json.message ?? 'Upload fehlgeschlagen');
			return `/media/${json.id}`;
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Upload fehlgeschlagen');
		} finally {
			uploading = false;
		}
	}

	async function pick(e: Event & { currentTarget: HTMLInputElement }, set: (v: string) => void) {
		const path = await upload(e.currentTarget.files?.[0]);
		if (path) set(path);
		e.currentTarget.value = '';
	}
</script>

<svelte:head><title>Merch | Studio</title></svelte:head>

<h1 class="text-3xl font-extrabold tracking-tight">Merch</h1>
<p class="mt-1 text-sm text-grey">
	Erscheint auf /merch. Inaktive Produkte sind dort ausgeblendet.
</p>

{#snippet fields(
	p: (typeof data.products)[number] | null,
	image: string,
	setImage: (v: string) => void
)}
	<div class="grid gap-3 sm:grid-cols-2">
		<div class="grid gap-2">
			<Label>Name</Label><Input name="name" required value={p?.name ?? ''} />
		</div>
		<div class="grid grid-cols-2 gap-3">
			<div class="grid gap-2">
				<Label>Preis in €</Label>
				<Input name="price" required inputmode="decimal" value={p ? cents(p.priceCents) : ''} />
			</div>
			<div class="grid gap-2">
				<Label>Reihenfolge</Label>
				<Input name="sort" type="number" min="0" value={p?.sort ?? 0} />
			</div>
		</div>
		<div class="grid gap-2 sm:col-span-2">
			<Label>Farben, kommagetrennt</Label>
			<Input name="colors" placeholder="Grau, Navy" value={p?.colors ?? ''} />
		</div>
		<div class="grid gap-2 sm:col-span-2">
			<Label>Beschreibung (optional)</Label>
			<Textarea name="description" rows={2} value={p?.description ?? ''} />
		</div>
		<div class="flex flex-wrap items-center gap-3 sm:col-span-2">
			{#if image}<img src={image} alt="" class="size-16 object-cover" />{/if}
			<label class="cursor-pointer text-sm font-semibold underline">
				{image ? 'Bild ersetzen' : 'Bild hochladen'}
				<input
					type="file"
					accept="image/*"
					class="sr-only"
					disabled={uploading}
					onchange={(e) => pick(e, setImage)}
				/>
			</label>
			{#if image}
				<button type="button" class="text-sm text-grey underline" onclick={() => setImage('')}>
					Entfernen
				</button>
			{/if}
			<input type="hidden" name="image" value={image} />
		</div>
		<label class="flex items-center gap-2 text-sm font-semibold">
			<input type="checkbox" name="active" checked={p?.active ?? true} class="size-4 accent-red" />
			Aktiv
		</label>
	</div>
{/snippet}

<section class="mt-8">
	<h2 class="font-extrabold">Neues Produkt</h2>
	<form method="POST" action="?/create" use:enhance class="mt-3">
		{@render fields(null, newImage, (v) => (newImage = v))}
		<Button type="submit" class="mt-4" disabled={uploading}>Anlegen</Button>
	</form>
</section>

<section class="mt-10">
	<h2 class="font-extrabold">Produkte</h2>
	<ul class="mt-3 divide-y border-y">
		{#each data.products as p (p.id)}
			<li class="py-5">
				<form
					method="POST"
					action="?/save"
					use:enhance={() =>
						async ({ update }) =>
							update({ reset: false })}
				>
					<input type="hidden" name="id" value={p.id} />
					{@render fields(p, images[p.id] ?? p.image, (v) => (images[p.id] = v))}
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
			</li>
		{:else}
			<li class="py-4 text-sm text-grey">Noch keine Produkte.</li>
		{/each}
	</ul>
</section>
