<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let editing = $state<string | null>(null);
	/** Validation error per form ('new' or the sport id), shown right at that form. */
	let errors = $state<Record<string, string>>({});

	/** Enhance handler for one form: inline error on failure, toast on success. */
	function submit(key: string, done: string, after?: () => void): SubmitFunction {
		return () =>
			async ({ result, update }) => {
				await update({ reset: key === 'new' });
				if (result.type === 'failure') {
					errors[key] =
						typeof result.data?.error === 'string' ? result.data.error : 'Speichern fehlgeschlagen';
				} else if (result.type === 'success') {
					delete errors[key];
					toast.success(done);
					after?.();
				}
			};
	}

	function startEditing(id: string) {
		delete errors[id];
		editing = id;
	}
</script>

<svelte:head><title>Sport | Studio</title></svelte:head>

{#snippet problem(key: string)}
	{#if errors[key]}
		<p class="text-sm font-semibold text-destructive" role="alert">{errors[key]}</p>
	{/if}
{/snippet}

{#snippet fields(s?: (typeof data.sports)[number])}
	{@const key = s?.id ?? 'new'}
	<div class="grid gap-3 sm:grid-cols-2">
		<div class="grid gap-2">
			<Label for="name-{key}">Sportart</Label>
			<Input id="name-{key}" name="name" value={s?.name ?? ''} required />
		</div>
		<div class="grid gap-2">
			<Label for="audience-{key}">Für wen</Label>
			<Input
				id="audience-{key}"
				name="audience"
				value={s?.audience ?? ''}
				placeholder="z. B. Anfänger*innen willkommen"
			/>
		</div>
		<div class="grid gap-2 sm:col-span-2">
			<Label for="description-{key}">Beschreibung</Label>
			<Textarea
				id="description-{key}"
				name="description"
				rows={2}
				value={s?.description ?? ''}
				placeholder="Was erwartet einen? Ein bis zwei Sätze."
			/>
		</div>
		<div class="grid gap-2">
			<Label for="schedule-{key}">Wann ungefähr</Label>
			<Input
				id="schedule-{key}"
				name="schedule"
				value={s?.schedule ?? ''}
				placeholder="z. B. Montags und donnerstags abends"
			/>
		</div>
		<div class="grid gap-2">
			<Label for="location-{key}">Wo</Label>
			<Input id="location-{key}" name="location" value={s?.location ?? ''} />
		</div>
		<div class="grid gap-2 sm:col-span-2">
			<Label for="bring-{key}">Mitbringen und Kosten</Label>
			<Input
				id="bring-{key}"
				name="bring"
				value={s?.bring ?? ''}
				placeholder="z. B. Hallenschuhe, Schläger gibt es vor Ort"
			/>
		</div>
		<div class="grid gap-2 sm:col-span-2">
			<Label for="whatsapp-{key}">Link zur WhatsApp-Gruppe (optional)</Label>
			<Input
				id="whatsapp-{key}"
				name="whatsapp"
				type="url"
				value={s?.whatsapp ?? ''}
				placeholder="https://chat.whatsapp.com/… Nur wenn es eine eigene Gruppe gibt"
			/>
		</div>
		<div class="grid gap-2">
			<Label for="sort-{key}">Reihenfolge</Label>
			<Input id="sort-{key}" name="sort" type="number" min="0" value={s?.sort ?? 0} />
		</div>
		<label class="flex items-center gap-2 self-end text-sm font-semibold">
			<input type="checkbox" name="active" checked={s?.active ?? true} class="size-4 accent-red" />
			Auf der Seite zeigen
		</label>
	</div>
{/snippet}

<h1 class="text-3xl font-extrabold tracking-tight">Sport</h1>
<p class="mt-1 text-sm text-grey">
	Die Sportarten auf der Seite Hochschulsport. Aktuelle Termine laufen über die WhatsApp-Gruppen,
	hier steht nur, was man wissen muss, um dazuzukommen.
</p>

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Sportart hinzufügen</h2>
	<form
		method="POST"
		action="?/create"
		use:enhance={submit('new', 'Hinzugefügt')}
		class="mt-4 grid gap-4"
	>
		{@render fields()}
		{@render problem('new')}
		<div><Button type="submit">Hinzufügen</Button></div>
	</form>
</section>

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Sportarten</h2>
	{#if data.sports.length === 0}
		<p class="mt-3 text-sm text-grey">Noch keine Sportarten. Die Seite zeigt dann einen Hinweis.</p>
	{:else}
		<ul class="mt-3 divide-y">
			{#each data.sports as s (s.id)}
				<li class="py-3 text-sm">
					{#if editing === s.id}
						<form
							method="POST"
							action="?/update"
							class="grid gap-4"
							use:enhance={submit(s.id, 'Gespeichert', () => (editing = null))}
						>
							<input type="hidden" name="id" value={s.id} />
							{@render fields(s)}
							{@render problem(s.id)}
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
								<strong>{s.name}</strong>
								{#if !s.active}<span class="text-grey"> (ausgeblendet)</span>{/if}
								<span class="block truncate text-grey">
									{[s.schedule, s.location].filter(Boolean).join(' · ') || 'Noch keine Details'}
								</span>
							</span>
							<Button size="sm" variant="secondary" onclick={() => startEditing(s.id)}>
								Bearbeiten
							</Button>
							<form
								method="POST"
								action="?/delete"
								use:enhance={(input) => {
									if (!confirm(`${s.name} löschen?`)) return input.cancel();
									return submit(`delete-${s.id}`, 'Gelöscht')(input);
								}}
							>
								<input type="hidden" name="id" value={s.id} />
								<Button size="sm" variant="destructive" type="submit">Löschen</Button>
							</form>
						</div>
						{@render problem(`delete-${s.id}`)}
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>
