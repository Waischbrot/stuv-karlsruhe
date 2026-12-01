<!-- One product: big photo with colour switcher, details beside it (alternating sides). -->
<script lang="ts">
	import { formatPrice } from '#lib/content/price.ts';
	import { splitList, swatch } from '#lib/content/product.ts';
	import type { Product } from '#lib/server/db/schema.ts';

	let { product, flip = false }: { product: Product; flip?: boolean } = $props();
	let active = $state(0);
	let sizes = $derived(splitList(product.sizes));
	let fits = $derived(splitList(product.fits));
</script>

<article
	class="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-14 {flip
		? 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:[&>*:first-child]:order-2'
		: ''}"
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
			<span class="absolute top-4 left-4 -rotate-3 bg-ink px-3 py-1 font-hand text-xl text-white">
				{product.variants[active]?.color}
			</span>
		</div>
		{#if product.variants.length > 1}
			<div class="mt-3 flex gap-3">
				{#each product.variants as v, i (v.color)}
					<button
						type="button"
						onclick={() => (active = i)}
						aria-label="{product.name} in {v.color} zeigen"
						class="size-20 overflow-hidden border-2 transition {i === active
							? 'border-ink'
							: 'border-transparent opacity-60 hover:opacity-100'}"
					>
						<img src={v.image} alt="" loading="lazy" class="size-full object-cover" />
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<div class={flip ? 'md:text-right' : ''}>
		<h2 class="text-7xl leading-[0.85] font-extrabold uppercase [font-stretch:75%] sm:text-9xl">
			{product.name}
		</h2>
		<p class="mt-3 text-4xl font-extrabold text-red [font-stretch:75%]">
			{formatPrice(product.priceCents)}
		</p>
		{#if product.description}<p class="mt-4 max-w-md text-lg {flip ? 'md:ml-auto' : ''}">
				{product.description}
			</p>{/if}

		<dl class="mt-8 grid gap-6">
			<div>
				<dt class="text-xs font-bold tracking-widest text-grey uppercase">Farbe</dt>
				<dd class="mt-2 flex flex-wrap gap-2 {flip ? 'md:justify-end' : ''}">
					{#each product.variants as v, i (v.color)}
						<button
							type="button"
							onclick={() => (active = i)}
							aria-pressed={i === active}
							class="flex items-center gap-2 border-2 px-3 py-1.5 text-sm font-semibold transition {i ===
							active
								? 'border-ink bg-ink text-white'
								: 'border-ink/15 hover:border-ink'}"
						>
							<span
								class="size-4 rounded-full border border-ink/20"
								style:background={swatch(v.color)}
							></span>
							{v.color}
						</button>
					{/each}
				</dd>
			</div>
			{#if sizes.length}
				<div>
					<dt class="text-xs font-bold tracking-widest text-grey uppercase">Größen</dt>
					<dd class="mt-2 flex flex-wrap gap-2 {flip ? 'md:justify-end' : ''}">
						{#each sizes as s (s)}
							<span
								class="grid h-10 min-w-10 place-items-center border-2 border-ink/15 px-2 text-sm font-bold"
							>
								{s}
							</span>
						{/each}
					</dd>
				</div>
			{/if}
			{#if fits.length}
				<div>
					<dt class="text-xs font-bold tracking-widest text-grey uppercase">Schnitt</dt>
					<dd class="mt-2 text-lg font-semibold">{fits.join(' oder ')}</dd>
				</div>
			{/if}
		</dl>
		<p class="mt-6 inline-block -rotate-2 font-hand text-2xl text-red">solange der Vorrat reicht</p>
	</div>
</article>
