<script lang="ts">
	import BrandIcon from '#lib/components/site/BrandIcon.svelte';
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

	<div class="mt-16 border-t-2 border-ink pt-8">
		<h2 class="text-4xl font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-5xl">
			So machst du mit
		</h2>
		<p class="mt-3 max-w-2xl text-lg">
			Komm einfach zu einem Training vorbei, eine Anmeldung brauchst du nicht. Jede Sportart hat
			eine eigene WhatsApp-Gruppe in der StuV-Community: Dort erfährst du, wann trainiert wird, und
			sagst per Umfrage Bescheid, ob du kommst.
		</p>
		<p class="mt-3 max-w-2xl text-lg">
			Für den Beitritt schreib uns mit deiner Handynummer. Auch wenn du selbst eine Gruppe leiten
			möchtest, melde dich gern.
		</p>
		<a
			href="mailto:sport@stuv-karlsruhe.de?subject=Hochschulsport"
			class="mt-6 inline-flex items-center gap-2 bg-red px-6 py-3 font-bold text-white transition hover:bg-ink"
		>
			<BrandIcon name="whatsapp" class="size-5" />sport@stuv-karlsruhe.de
		</a>
	</div>
</section>
