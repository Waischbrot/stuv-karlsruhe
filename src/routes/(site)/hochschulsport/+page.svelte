<script lang="ts">
	import BrandIcon from '#lib/components/site/BrandIcon.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import { groupByWeekday } from '#lib/content/weekdays.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let days = $derived(groupByWeekday(data.sessions));
	let activeDays = $derived(days.filter((d) => d.items.length));
</script>

<svelte:head><title>Hochschulsport | StuV Karlsruhe</title></svelte:head>

{#snippet session(s: (typeof data.sessions)[number])}
	<p class="font-extrabold tracking-tight uppercase [font-stretch:75%]">{s.sport}</p>
	<p class="text-sm">{s.startTime}{s.endTime ? ` bis ${s.endTime}` : ''} Uhr</p>
	{#if s.location}<p class="text-sm text-grey">{s.location}</p>{/if}
	{#if s.note}<p class="font-hand text-red">{s.note}</p>{/if}
{/snippet}

<section class="mx-auto max-w-5xl px-4 py-12">
	<div class="relative text-center">
		<h1
			class="text-6xl leading-[0.9] font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-8xl"
		>
			Hochschulsport
		</h1>
		<p class="mx-auto mt-6 max-w-xl text-lg">
			Bewegung gehört zum Studium dazu. Komm vorbei, probier etwas aus und bring gern Freunde mit.
		</p>
	</div>

	<div class="mt-14">
		<h2 class="font-hand text-4xl text-red">Wochenplan</h2>
		{#if data.sessions.length === 0}
			<div class="mt-4 border-t-2 border-ink pt-6">
				<p class="text-lg">
					Der neue Plan kommt bald. Sobald die Zeiten feststehen, findest du sie hier. Aktuelles
					gibt es auch auf
					<a class="font-bold text-red underline underline-offset-4" href={site.instagram.url}>
						Instagram
					</a>.
				</p>
			</div>
		{:else}
			<!-- Mobile: grouped list -->
			<div class="mt-4 grid gap-6 md:hidden">
				{#each activeDays as day (day.weekday)}
					<div class="border-t-2 pt-3 {day.weekday === data.today ? 'border-red' : 'border-ink'}">
						<h3
							class="text-2xl font-extrabold tracking-tight uppercase [font-stretch:75%] {day.weekday ===
							data.today
								? 'text-red'
								: ''}"
						>
							{day.label}{day.weekday === data.today ? ' (heute)' : ''}
						</h3>
						<ul class="mt-2 grid gap-3">
							{#each day.items as s (s.id)}<li>{@render session(s)}</li>{/each}
						</ul>
					</div>
				{/each}
			</div>
			<!-- Desktop: week grid -->
			<div class="mt-4 hidden grid-cols-7 gap-x-4 md:grid">
				{#each days as day (day.weekday)}
					<div
						class="border-t-2 pt-3 {day.weekday === data.today
							? 'border-red bg-pink/40'
							: 'border-ink'} px-2 pb-4"
					>
						<h3
							class="text-lg font-extrabold tracking-tight uppercase [font-stretch:75%] {day.weekday ===
							data.today
								? 'text-red'
								: ''}"
						>
							{day.label.slice(0, 2)}
						</h3>
						<ul class="mt-2 grid gap-4">
							{#each day.items as s (s.id)}<li>{@render session(s)}</li>{/each}
						</ul>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	{#if data.sports.length}
		<div class="mt-14">
			<h2 class="font-hand text-4xl text-red">Alle Angebote</h2>
			<p class="mt-3 text-2xl font-extrabold tracking-tight uppercase [font-stretch:75%]">
				{data.sports.join(' / ')}
			</p>
		</div>
	{/if}

	<div
		class="relative mt-16 grid items-center gap-8 border-t-2 border-ink pt-8 md:grid-cols-[auto_1fr]"
	>
		<Krokki
			pose={pickPose('sport', 'ball')}
			class="absolute -top-24 right-0 w-24 -rotate-3 sm:-top-32 sm:w-36"
		/>
		<div class="hidden size-40 md:block" aria-hidden="true">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- SVG generated server-side by qrSvg() -->
			{@html data.qr}
		</div>
		<div>
			<h2 class="text-4xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-5xl">
				Komm in die Gruppe
			</h2>
			<p class="mt-3 max-w-xl">
				In der WhatsApp-Gruppe erfährst du, wann trainiert wird und ob etwas ausfällt. Scanne den
				Code oder tippe auf den Button.
			</p>
			<a
				href={site.whatsapp.sport}
				class="mt-5 inline-flex items-center gap-2 rounded-full bg-red px-6 py-3 font-bold text-white md:hidden"
			>
				<BrandIcon name="whatsapp" class="size-5" />Gruppe beitreten
			</a>
			<p class="mt-5 font-hand text-2xl text-grey">
				Fragen? Schreib an
				<a class="text-red" href="mailto:sport@stuv-karlsruhe.de">sport@stuv-karlsruhe.de</a>
			</p>
		</div>
	</div>
</section>
