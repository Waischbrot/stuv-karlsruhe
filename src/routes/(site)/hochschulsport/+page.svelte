<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import BrandIcon from '#lib/components/site/BrandIcon.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import { groupByWeekday } from '#lib/content/weekdays.ts';
	import { site } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let days = $derived(groupByWeekday(data.sessions));
	/** Details from the StuV sport posts on Instagram. */
	const facts = [
		{
			sport: 'Basketball',
			text: 'Zweimal pro Woche: montags im Kant-Gymnasium, donnerstags in der Hebel-Schule.'
		},
		{
			sport: 'Volleyball',
			text: 'Zweimal pro Woche: montags im Kant-Gymnasium, donnerstags in der Heinrich-Hübsch-Schule.'
		},
		{
			sport: 'Badminton',
			text: 'Dienstags in der Marylandschule, donnerstags in der Heinrich-Hübsch-Schule. Schläger und Bälle gibt es vor Ort.'
		},
		{
			sport: 'Laufen',
			text: 'Treffpunkt ist der Haupteingang der DHBW, im Winter um 18 Uhr, im Sommer um 19 Uhr. Rund 6 km, das Tempo passt sich der Gruppe an. Den Tag stimmen wir jede Woche in der Gruppe ab.'
		}
	];
	let activeDays = $derived(days.filter((d) => d.items.length));
</script>

<Seo
	title="Hochschulsport"
	description="Basketball, Badminton, Volleyball und Laufen: Trainingszeiten und Hallen des Hochschulsports an der DHBW Karlsruhe und wie du mitmachst."
/>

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

	<div class="mt-16">
		<h2 class="font-hand text-4xl text-red">Gut zu wissen</h2>
		<dl class="mt-4 grid gap-x-12 gap-y-6 border-t-2 border-ink pt-6 sm:grid-cols-2">
			{#each facts as f (f.sport)}
				<div>
					<dt class="text-2xl font-extrabold uppercase [font-stretch:75%]">{f.sport}</dt>
					<dd class="mt-1 text-grey">{f.text}</dd>
				</div>
			{/each}
		</dl>
	</div>

	<div class="relative mt-16 border-t-2 border-ink pt-10 text-center">
		<Krokki
			pose={pickPose('sport', 'ball')}
			class="mx-auto mb-4 w-24 -rotate-3 lg:absolute lg:top-6 lg:right-0 lg:m-0 lg:w-36"
		/>
		<h2 class="text-4xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-5xl">
			So machst du mit
		</h2>
		<p class="mx-auto mt-3 max-w-xl text-lg text-grey">
			Komm einfach zu einem Training vorbei, eine Anmeldung brauchst du nicht. In der
			WhatsApp-Gruppe erfährst du, wann trainiert wird, und sagst per Umfrage Bescheid, ob du
			kommst.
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
			class="mt-5 inline-flex items-center gap-2 text-xl font-bold tracking-[0.15em] uppercase underline decoration-red decoration-2 underline-offset-[6px] hover:text-red sm:text-2xl"
		>
			<BrandIcon name="whatsapp" class="size-6" />WhatsApp ↗
		</a>
	</div>
</section>
