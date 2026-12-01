<script lang="ts">
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { formatPrice } from '#lib/content/price.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** Second view per product shot (static photos from the shooting). */
	const second: Record<string, string> = {
		'/img/merch/hoodie-grau.webp': '/img/merch/hoodie-navy.webp',
		'/img/merch/tshirt-weiss.webp': '/img/merch/tshirt-navy.webp'
	};

	const swatch: Record<string, string> = {
		grau: '#9aa0a4',
		navy: '#1c2a4a',
		weiß: '#ffffff',
		weiss: '#ffffff',
		schwarz: '#161616',
		rot: '#e2001a'
	};
	const colorList = (s: string) =>
		s
			.split(',')
			.map((c) => c.trim())
			.filter(Boolean);

	const orders = $derived([
		{
			name: 'WhatsApp',
			href: site.whatsapp.merch,
			qr: data.whatsappQr,
			cta: 'Per WhatsApp schreiben'
		},
		{
			name: 'Instagram',
			href: site.instagram.dm,
			qr: data.instagramQr,
			cta: 'Per Instagram schreiben'
		}
	]);
</script>

<svelte:head>
	<title>Merch | StuV Karlsruhe</title>
	<meta
		name="description"
		content="Hoodies und T-Shirts der StuV Karlsruhe. Bestellen per WhatsApp oder Instagram, Abholung bei der StuV Sitzung."
	/>
</svelte:head>

<section class="relative mx-auto max-w-3xl px-4 pt-12 text-center sm:pt-16">
	<Krokki
		pose="sunglasses"
		class="absolute top-4 right-0 w-24 rotate-6 sm:top-8 sm:-right-16 sm:w-36"
	/>
	<h1 class="text-6xl font-extrabold uppercase [font-stretch:75%] sm:text-8xl">
		Merch <span
			class="inline-block -rotate-3 bg-ink px-3 font-serif text-pink normal-case italic [font-stretch:100%]"
		>
			drop
		</span>
	</h1>
	<p class="mx-auto mt-4 max-w-xl text-lg text-grey">
		Hoodies und T-Shirts von Studis für Studis. Schreib uns, was du haben willst, und hol es bei der
		nächsten Sitzung ab.
	</p>
	<p class="mt-2 -rotate-2 font-hand text-3xl text-red">limitiert, solange der Vorrat reicht</p>
</section>

<section class="mx-auto mt-14 grid max-w-6xl gap-16 px-4 sm:mt-20 sm:gap-24">
	{#each data.products as p, i (p.id)}
		{@const alt = second[p.image]}
		<article class="grid items-center gap-6 md:grid-cols-2 md:gap-12">
			<div class="relative {i % 2 ? 'md:order-2' : ''}">
				{#if p.image}
					<img
						src={p.image}
						alt={p.name}
						width="1200"
						height="1200"
						class="aspect-square w-full object-cover"
						loading={i === 0 ? 'eager' : 'lazy'}
					/>
				{:else}
					<div class="aspect-square w-full bg-cream"></div>
				{/if}
				{#if alt}
					<img
						src={alt}
						alt="{p.name} in Navy"
						width="1200"
						height="1200"
						loading="lazy"
						class="absolute -right-2 -bottom-6 w-2/5 rotate-3 border-4 border-white object-cover shadow-md sm:-right-6"
					/>
				{/if}
			</div>
			<div class="text-center md:text-left">
				<h2 class="text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">{p.name}</h2>
				<p class="mt-2 text-4xl font-extrabold text-red [font-stretch:75%]">
					{formatPrice(p.priceCents)}
				</p>
				{#if p.description}<p class="mt-3 text-grey">{p.description}</p>{/if}
				{#if colorList(p.colors).length}
					<ul class="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 md:justify-start">
						{#each colorList(p.colors) as c (c)}
							<li class="flex items-center gap-2 font-semibold">
								<span
									class="size-4 rounded-full border border-ink/25"
									style:background={swatch[c.toLowerCase()] ?? '#e9e9e9'}
								></span>
								{c}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</article>
	{:else}
		<p class="text-center text-grey">Gerade ist nichts verfügbar. Schau bald wieder vorbei.</p>
	{/each}
</section>

<section class="mx-auto mt-24 mb-20 max-w-4xl px-4">
	<h2 class="text-center text-5xl font-extrabold uppercase [font-stretch:75%] sm:text-7xl">
		So bestellst du
	</h2>
	<p class="mx-auto mt-4 max-w-xl text-center text-grey">
		Schreib uns mit Artikel, Größe und Farbe. Wir melden uns und legen deine Bestellung zur Abholung
		bereit.
	</p>
	<div class="mt-10 grid gap-12 sm:grid-cols-2">
		{#each orders as o (o.name)}
			<div class="text-center">
				<h3 class="text-3xl font-extrabold uppercase [font-stretch:75%]">{o.name}</h3>
				<div class="mx-auto mt-4 hidden size-44 sm:block" role="img" aria-label="QR-Code {o.name}">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVG generated server-side by qrSvg -->
					{@html o.qr}
				</div>
				<p class="mt-2 hidden font-hand text-2xl text-grey sm:block">mit dem Handy scannen</p>
				<a
					href={o.href}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-4 inline-block rounded-full bg-red px-6 py-3 font-bold text-white transition hover:bg-ink sm:mt-3 sm:bg-transparent sm:px-0 sm:py-0 sm:text-red sm:hover:bg-transparent sm:hover:underline"
				>
					{o.cta}
				</a>
			</div>
		{/each}
	</div>
	<p class="mt-12 text-center text-lg">
		Abholung bei der <strong>{site.meeting.label}</strong>, {site.meeting.day}
		{site.meeting.time}, {site.meeting.room}.
	</p>
</section>
