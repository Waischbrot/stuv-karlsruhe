<!-- Form fields for one product. Variants (colour + photo) are submitted as parallel lists. -->
<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { formatPrice } from '#lib/content/price.ts';
	import type { Product } from '#lib/server/db/schema.ts';

	let { product, uploading = $bindable(false) }: { product?: Product; uploading?: boolean } =
		$props();

	// svelte-ignore state_referenced_locally
	let variants = $state(
		product?.variants.length ? product.variants.map((v) => ({ ...v })) : [{ color: '', image: '' }]
	);

	async function upload(i: number, file: File | undefined) {
		if (!file) return;
		uploading = true;
		try {
			const body = new FormData();
			body.set('file', file);
			const res = await fetch('/studio/upload', { method: 'POST', body });
			const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
			if (!res.ok || !json.id) throw new Error(json.message ?? 'Upload fehlgeschlagen');
			variants[i].image = `/media/${json.id}`;
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Upload fehlgeschlagen');
		} finally {
			uploading = false;
		}
	}
</script>

<div class="grid gap-3 sm:grid-cols-2">
	<div class="grid gap-1.5">
		<Label>Name</Label><Input name="name" required value={product?.name ?? ''} />
	</div>
	<div class="grid gap-1.5">
		<Label>Preis</Label>
		<Input
			name="price"
			required
			placeholder="10,00"
			value={product ? formatPrice(product.priceCents).replace(/\s?€/, '') : ''}
		/>
	</div>
	<div class="grid gap-1.5 sm:col-span-2">
		<Label>Beschreibung</Label>
		<Textarea name="description" rows={2} value={product?.description ?? ''} />
	</div>
	<div class="grid gap-1.5">
		<Label>Größen</Label><Input
			name="sizes"
			placeholder="XS, S, M, L, XL"
			value={product?.sizes ?? ''}
		/>
	</div>
	<div class="grid gap-1.5">
		<Label>Schnitte</Label>
		<Input name="fits" placeholder="Unisex, Women’s Fit" value={product?.fits ?? ''} />
	</div>

	<fieldset class="grid gap-2 sm:col-span-2">
		<legend class="mb-1 text-sm font-semibold">Farben mit Foto</legend>
		{#each variants as v, i (i)}
			<div class="flex flex-wrap items-center gap-3 rounded-lg bg-cream/60 p-2">
				{#if v.image}<img src={v.image} alt="" class="size-14 rounded object-cover" />{/if}
				<Input
					name="variant_color"
					bind:value={v.color}
					placeholder="Farbe, z. B. Grau"
					class="w-40"
					required
				/>
				<input type="hidden" name="variant_image" value={v.image} />
				<label class="cursor-pointer text-sm font-semibold underline">
					{v.image ? 'Foto ersetzen' : 'Foto hochladen'}
					<input
						type="file"
						accept="image/*"
						class="sr-only"
						disabled={uploading}
						onchange={(e) => upload(i, e.currentTarget.files?.[0])}
					/>
				</label>
				{#if variants.length > 1}
					<button
						type="button"
						class="ml-auto text-sm text-grey"
						onclick={() => variants.splice(i, 1)}
					>
						Entfernen
					</button>
				{/if}
			</div>
		{/each}
		<button
			type="button"
			class="justify-self-start text-sm font-semibold text-red"
			onclick={() => variants.push({ color: '', image: '' })}
		>
			+ Farbe
		</button>
	</fieldset>

	<div class="grid gap-1.5">
		<Label>Reihenfolge</Label><Input name="sort" type="number" min="0" value={product?.sort ?? 0} />
	</div>
	<label class="flex items-center gap-2 self-end text-sm font-semibold">
		<input
			type="checkbox"
			name="active"
			checked={product?.active ?? true}
			class="size-4 accent-red"
		/>
		Auf der Seite zeigen
	</label>
</div>
