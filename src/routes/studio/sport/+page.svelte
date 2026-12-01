<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { WEEKDAYS, weekdayLabel } from '#lib/content/weekdays.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let editing = $state<string | null>(null);
</script>

<svelte:head><title>Sport | Studio</title></svelte:head>

{#snippet fields(s?: (typeof data.sessions)[number])}
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		<div class="grid gap-2">
			<Label for="sport-{s?.id ?? 'new'}">Sportart</Label>
			<Input id="sport-{s?.id ?? 'new'}" name="sport" value={s?.sport ?? ''} required />
		</div>
		<div class="grid gap-2">
			<Label for="weekday-{s?.id ?? 'new'}">Wochentag</Label>
			<select
				id="weekday-{s?.id ?? 'new'}"
				name="weekday"
				class="h-9 rounded-md border bg-white px-3 text-sm"
			>
				{#each WEEKDAYS as day, i (day)}
					<option value={i + 1} selected={(s?.weekday ?? 1) === i + 1}>{day}</option>
				{/each}
			</select>
		</div>
		<div class="grid gap-2">
			<Label for="start-{s?.id ?? 'new'}">Beginn</Label>
			<Input
				id="start-{s?.id ?? 'new'}"
				name="startTime"
				type="time"
				value={s?.startTime ?? ''}
				required
			/>
		</div>
		<div class="grid gap-2">
			<Label for="end-{s?.id ?? 'new'}">Ende (optional)</Label>
			<Input id="end-{s?.id ?? 'new'}" name="endTime" type="time" value={s?.endTime ?? ''} />
		</div>
		<div class="grid gap-2 sm:col-span-1 lg:col-span-2">
			<Label for="loc-{s?.id ?? 'new'}">Ort</Label>
			<Input id="loc-{s?.id ?? 'new'}" name="location" value={s?.location ?? ''} />
		</div>
		<div class="grid gap-2 sm:col-span-1 lg:col-span-2">
			<Label for="note-{s?.id ?? 'new'}">Hinweis</Label>
			<Input id="note-{s?.id ?? 'new'}" name="note" value={s?.note ?? ''} />
		</div>
	</div>
{/snippet}

<h1 class="text-3xl font-extrabold tracking-tight">Sport</h1>
<p class="mt-1 text-sm text-grey">Der Wochenplan der Seite Hochschulsport.</p>

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Termin hinzufügen</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-4">
		{@render fields()}
		<div><Button type="submit">Hinzufügen</Button></div>
	</form>
	{#if form?.error}<p class="mt-3 text-sm font-semibold text-destructive">{form.error}</p>{/if}
</section>

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Termine</h2>
	{#if data.sessions.length === 0}
		<p class="mt-3 text-sm text-grey">Noch keine Termine. Die Seite zeigt dann einen Hinweis.</p>
	{:else}
		<ul class="mt-3 divide-y">
			{#each data.sessions as s (s.id)}
				<li class="py-3 text-sm">
					{#if editing === s.id}
						<form
							method="POST"
							action="?/update"
							class="grid gap-4"
							use:enhance={() =>
								async ({ result, update }) => {
									await update({ reset: false });
									if (result.type === 'success') editing = null;
								}}
						>
							<input type="hidden" name="id" value={s.id} />
							{@render fields(s)}
							<div class="flex gap-2">
								<Button type="submit" size="sm">Speichern</Button>
								<Button type="button" size="sm" variant="ghost" onclick={() => (editing = null)}>
									Abbrechen
								</Button>
							</div>
						</form>
					{:else}
						<div class="flex flex-wrap items-center gap-3">
							<span class="min-w-0 flex-1">
								<strong>{s.sport}</strong>
								<span class="text-grey">
									· {weekdayLabel(s.weekday)}, {s.startTime}{s.endTime ? ` bis ${s.endTime}` : ''}
									{s.location ? `· ${s.location}` : ''}
									{s.note ? `· ${s.note}` : ''}
								</span>
							</span>
							<Button size="sm" variant="secondary" onclick={() => (editing = s.id)}>
								Bearbeiten
							</Button>
							<form
								method="POST"
								action="?/delete"
								use:enhance={({ cancel }) => {
									if (!confirm(`${s.sport} löschen?`)) cancel();
								}}
							>
								<input type="hidden" name="id" value={s.id} />
								<Button size="sm" variant="destructive" type="submit">Löschen</Button>
							</form>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>
