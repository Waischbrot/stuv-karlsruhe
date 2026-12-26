<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import BrandIcon from '#lib/components/site/BrandIcon.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let names = $derived(data.sports.map((s) => s.name));
	let description = $derived(
		names.length
			? `${names.join(', ')}: der kostenlose Hochschulsport der StuV an der DHBW Karlsruhe. Was dich erwartet, wo trainiert wird und wie du in die WhatsApp-Gruppe kommst.`
			: 'Der kostenlose Hochschulsport der StuV an der DHBW Karlsruhe und wie du mitmachst.'
	);
</script>

<Seo title="Hochschulsport" {description} />

{#snippet detail(label: string, value: string)}
	{#if value}
		<div>
			<dt class="text-xs font-bold tracking-[0.15em] text-grey uppercase">{label}</dt>
			<dd class="mt-0.5">{value}</dd>
		</div>
	{/if}
{/snippet}

<section class="mx-auto max-w-5xl px-4 py-12">
	<div class="text-center">
		<h1
			class="text-5xl leading-[0.9] font-extrabold tracking-tight uppercase [font-stretch:75%] min-[400px]:text-6xl sm:text-8xl"
		>
			Hochschulsport
		</h1>
		<p class="mx-auto mt-6 max-w-xl text-lg">
			Die StuV organisiert Sport für alle Studis der DHBW Karlsruhe, kostenlos. Komm vorbei, probier
			etwas aus und bring gern Freunde mit.
		</p>
	</div>

	<p class="mx-auto mt-12 max-w-2xl text-center font-hand text-2xl text-red">
		Ob ein Training stattfindet und wer kommt, steht immer aktuell in der WhatsApp-Gruppe.
	</p>

	{#if data.sports.length === 0}
		<p class="mt-10 border-t-2 border-ink pt-6 text-lg">
			Gerade sind keine Sportarten eingetragen. Was aktuell läuft, steht in der WhatsApp-Gruppe.
		</p>
	{:else}
		<div class="mt-10 grid gap-x-12 gap-y-14 md:grid-cols-2">
			{#each data.sports as s (s.id)}
				<article class="border-t-2 border-ink pt-5">
					<h2
						class="text-4xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-5xl"
					>
						{s.name}
					</h2>
					{#if s.description}<p class="mt-3 text-lg">{s.description}</p>{/if}
					<dl class="mt-5 grid gap-3">
						{@render detail('Für wen', s.audience)}
						{@render detail('Wann ungefähr', s.schedule)}
						{@render detail('Wo', s.location)}
						{@render detail('Mitbringen', s.bring)}
					</dl>
					{#if s.whatsapp}
						<a
							href={s.whatsapp}
							target="_blank"
							rel="noopener noreferrer"
							class="mt-4 inline-flex items-center gap-2 py-2 font-bold underline decoration-red decoration-2 underline-offset-4 hover:text-red"
						>
							<BrandIcon name="whatsapp" class="size-5" />Zur {s.name}-Gruppe ↗
						</a>
					{/if}
				</article>
			{/each}
		</div>
	{/if}

	<div class="relative mt-20 border-t-2 border-ink pt-10 text-center">
		<Krokki
			pose={pickPose('sport', 'ball')}
			class="mx-auto mb-4 w-24 -rotate-3 lg:absolute lg:top-6 lg:right-0 lg:m-0 lg:w-36"
		/>
		<h2 class="text-4xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-5xl">
			So machst du mit
		</h2>
		<p class="mx-auto mt-3 max-w-xl text-lg text-grey">
			Tritt der WhatsApp-Gruppe bei. Dort steht, wann und wo trainiert wird, und du kommst einfach
			vorbei.
		</p>
		<div
			class="mx-auto mt-8 hidden size-44 sm:block"
			role="img"
			aria-label="QR-Code WhatsApp-Gruppe"
		>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVG generated server-side by qrSvg -->
			{@html data.qr}
		</div>
		<a
			href={site.whatsapp.sport}
			target="_blank"
			rel="noopener noreferrer"
			class="mt-5 inline-flex items-center gap-2 py-2 text-xl font-bold tracking-[0.15em] uppercase underline decoration-red decoration-2 underline-offset-[6px] hover:text-red sm:text-2xl"
		>
			<BrandIcon name="whatsapp" class="size-6" />WhatsApp ↗
		</a>
	</div>
</section>
