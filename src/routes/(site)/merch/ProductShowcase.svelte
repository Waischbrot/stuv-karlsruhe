<!--
  One product: photo beside a short text. Colour photos are clickable:
  on phones right under the big photo, on larger screens below the text.
-->
<script lang="ts">
	import { formatPrice } from '#lib/content/price.ts';
	import { joinGerman, splitList } from '#lib/content/product.ts';
	import type { Product } from '#lib/server/db/schema.ts';

	let { product, flip = false }: { product: Product; flip?: boolean } = $props();
	let active = $state(0);
	let colors = $derived(product.variants.map((v) => v.color));
	let sizes = $derived(splitList(product.sizes));
	let fits = $derived(splitList(product.fits));
</script>

{#snippet thumbs(rowClass: string, size: string)}
	{#if product.variants.length > 1}
		<div class={rowClass}>
			{#each product.variants as v, i (v.color)}
				<button
					type="button"
					onclick={() => (active = i)}
					aria-label="{product.name} in {v.color} zeigen"
					aria-pressed={i === active}
					class="{size} overflow-hidden border-2 transition {i === active
						? 'border-ink'
						: 'border-transparent opacity-60 hover:opacity-100'}"
				>
					<!-- alt empty: the button label already names product and colour. -->
					<img
						src={v.image}
						alt=""
						width="1200"
						height="1200"
						loading="lazy"
						class="size-full object-cover"
					/>
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

<article
	class="grid grid-cols-1 items-center gap-6 md:gap-14 {flip
		? 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:[&>*:first-child]:order-2'
		: 'md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'}"
>
	<div>
		<div class="relative aspect-square overflow-hidden bg-white shadow-xl">
			{#each product.variants as v, i (v.color)}
				<img
					src={v.image}
					alt="{product.name} in {v.color}"
					width="1200"
					height="1200"
					loading="lazy"
					class="absolute inset-0 size-full object-cover transition-opacity duration-300 {i ===
					active
						? 'opacity-100'
						: 'opacity-0'}"
				/>
			{/each}
		</div>
		{@render thumbs('mt-3 flex gap-2 md:hidden', 'size-16')}
	</div>

	<div class={flip ? 'md:text-right' : ''}>
		<h2 class="text-7xl leading-[0.85] font-extrabold uppercase [font-stretch:75%] sm:text-9xl">
			{product.name}
		</h2>
		<p class="mt-3 text-3xl font-extrabold text-red [font-stretch:75%]">
			{formatPrice(product.priceCents)}
		</p>
		<div class="mt-5 grid max-w-md gap-3 text-lg {flip ? 'md:ml-auto' : ''}">
			{#if product.description}<p>{product.description}</p>{/if}
			<p>
				Gibt es in <strong>{joinGerman(colors)}</strong>{#if sizes.length}, in den Größen {joinGerman(
						sizes
					)}{/if}.
				{#if fits.length}Schnitt: {joinGerman(fits).replace(' und ', ' oder ')}.{/if}
			</p>
		</div>
		{@render thumbs(`mt-6 hidden gap-3 md:flex ${flip ? 'md:justify-end' : ''}`, 'size-24')}
	</div>
</article>
