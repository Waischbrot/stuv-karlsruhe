<script lang="ts">
	import BrandIcon from '#lib/components/site/BrandIcon.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import { site } from '#lib/site.ts';
	import ProductShowcase from './ProductShowcase.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const orders = $derived([
		{ name: 'WhatsApp', icon: 'whatsapp' as const, href: site.whatsapp.merch, qr: data.whatsappQr },
		{ name: 'Instagram', icon: 'instagram' as const, href: site.instagram.dm, qr: data.instagramQr }
	]);
</script>

<svelte:head>
	<title>Merch | StuV Karlsruhe</title>
	<meta
		name="description"
		content="Hoodies und T-Shirts der StuV Karlsruhe. Bestellen per WhatsApp oder Instagram."
	/>
</svelte:head>

<section class="relative mx-auto max-w-3xl px-4 pt-12 text-center sm:pt-16">
	<Krokki
		pose={pickPose('merch', 'sunglasses')}
		class="mx-auto mb-4 w-24 rotate-6 lg:absolute lg:top-10 lg:-right-24 lg:m-0 lg:w-36"
	/>
	<h1 class="text-6xl font-extrabold uppercase [font-stretch:75%] sm:text-8xl">
		Merch <span
			class="inline-block -rotate-3 bg-ink px-3 font-serif text-red normal-case italic [font-stretch:100%]"
		>
			drop
		</span>
	</h1>
	<p class="mx-auto mt-4 max-w-xl text-lg text-grey">
		Hoodies und T-Shirts von Studis für Studis, mit Karlsruhe-Print im College-Look.
	</p>
	<p class="mt-2 -rotate-2 font-hand text-3xl text-red">solange der Vorrat reicht</p>
</section>

<div class="mx-auto mt-16 grid max-w-7xl gap-24 px-4 sm:mt-24 sm:gap-32">
	{#each data.products as p, i (p.id)}
		<ProductShowcase product={p} flip={i % 2 === 1} />
	{:else}
		<p class="text-center text-grey">Gerade ist nichts verfügbar. Schau bald wieder vorbei.</p>
	{/each}
</div>

<section class="mx-auto mt-32 mb-20 max-w-5xl px-4 text-center">
	<h2 class="text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">So bestellst du</h2>
	<p class="mx-auto mt-4 max-w-xl text-lg text-grey">
		Schreib uns, was du willst: Artikel, Farbe, Größe und Schnitt. Wir melden uns bei dir.
	</p>
	<div class="mt-12 grid gap-12 sm:grid-cols-2">
		{#each orders as o (o.name)}
			<div>
				<div class="mx-auto hidden size-44 sm:block" role="img" aria-label="QR-Code {o.name}">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVG generated server-side by qrSvg -->
					{@html o.qr}
				</div>
				<a
					href={o.href}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-5 inline-flex items-center gap-2 text-xl font-bold tracking-[0.15em] uppercase underline decoration-red decoration-2 underline-offset-[6px] hover:text-red sm:text-2xl"
				>
					<BrandIcon name={o.icon} class="size-6" />{o.name} ↗
				</a>
			</div>
		{/each}
	</div>
</section>
