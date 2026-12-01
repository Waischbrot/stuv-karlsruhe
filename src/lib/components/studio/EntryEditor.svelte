<!--
  Editor for posts, events and info pages. The whole form state lives in `v` and is
  submitted as one JSON field; the server validates it with entryInputSchema.
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import EntryArticle from '#lib/components/site/EntryArticle.svelte';
	import PostCard from '#lib/components/site/PostCard.svelte';
	import Prose from '#lib/components/site/Prose.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { CARD_TEMPLATES, CARD_TONES, TEMPLATE_LABELS, TONE_LABELS } from '#lib/content/card.ts';
	import { ENTRY_KINDS, KIND_LABELS } from '#lib/content/entry.ts';
	import { FORM_FIELD, type EntryFormValues } from '#lib/content/entry-form.ts';
	import { parseBerlinLocal } from '#lib/content/time.ts';
	import { TONE_CLASSES } from '#lib/content/tones.ts';

	type Props = { initial: EntryFormValues; error?: string; isNew?: boolean };
	const BODY_PLACEHOLDER =
		'## Zwischenüberschrift\n\nText mit **fett**, *kursiv* und [Links](https://…).\n\n- Liste';
	let { initial, error, isNew = false }: Props = $props();

	// The editor works on its own copy of the initial values.
	// svelte-ignore state_referenced_locally
	let v = $state(structuredClone(initial));
	// svelte-ignore state_referenced_locally
	let itemsText = $state(initial.card.items.join('\n'));
	let tab = $state<'write' | 'preview'>('write');
	let saving = $state(false);
	let uploading = $state(false);
	// svelte-ignore state_referenced_locally
	let sellTickets = $state(Boolean(initial.ticketUrl));

	let isEvent = $derived(v.kind === 'event');
	let isPage = $derived(v.kind === 'page');
	let startsAt = $derived(isEvent ? parseBerlinLocal(v.startsAt) : null);

	$effect(() => {
		if (page.url.searchParams.has('saved')) toast.success('Gespeichert');
	});
	$effect(() => {
		if (error) toast.error(error);
	});

	function setItems(text: string) {
		itemsText = text;
		v.card.items = text
			.split('\n')
			.map((s) => s.trim())
			.filter(Boolean)
			.slice(0, 6);
	}

	async function upload(file: File | undefined): Promise<string | undefined> {
		if (!file) return;
		uploading = true;
		try {
			const body = new FormData();
			body.set('file', file);
			const res = await fetch('/studio/upload', { method: 'POST', body });
			const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
			if (!res.ok || !json.id) throw new Error(json.message ?? 'Upload fehlgeschlagen');
			return json.id;
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Upload fehlgeschlagen');
		} finally {
			uploading = false;
		}
	}

	async function setCover(e: Event & { currentTarget: HTMLInputElement }) {
		const id = await upload(e.currentTarget.files?.[0]);
		if (id) {
			v.coverId = id;
			v.card.template = 'photo';
		}
		e.currentTarget.value = '';
	}

	async function insertImage(e: Event & { currentTarget: HTMLInputElement }) {
		const id = await upload(e.currentTarget.files?.[0]);
		if (id) v.body = `${v.body.trimEnd()}\n\n![Bildbeschreibung](/media/${id})\n`;
		e.currentTarget.value = '';
	}

	async function addGallery(e: Event & { currentTarget: HTMLInputElement }) {
		const input = e.currentTarget;
		for (const file of Array.from(input.files ?? [])) {
			const id = await upload(file);
			if (id) v.gallery.push(id);
		}
		input.value = '';
	}

	const chip = (on: boolean) =>
		`rounded-full px-4 py-2 text-sm font-semibold transition ${on ? 'bg-ink text-white' : 'bg-cream hover:bg-ink/10'}`;

	/** Whole editor: form or a preview of the finished post page. */
	let mode = $state<'edit' | 'preview'>('edit');
	/** Online state as stored on the server; decides which buttons are shown. */
	// svelte-ignore state_referenced_locally
	let online = $state(!isNew && initial.published);
	let preview = $derived({
		kind: v.kind,
		title: v.title || 'Titel',
		excerpt: v.excerpt,
		body: v.body,
		card: v.card,
		coverId: v.coverId,
		gallery: v.gallery,
		startsAt,
		endsAt: isEvent ? parseBerlinLocal(v.endsAt) : null,
		location: v.location,
		ticketUrl: v.ticketUrl || null,
		publishedAt: v.published ? new Date() : null
	});
</script>

{#snippet saveButtons(size: string)}
	<Button
		type="submit"
		form="entry-form"
		name="intent"
		value={online ? 'keep' : 'publish'}
		class="{size} flex-1 rounded-full"
		disabled={saving || uploading}
	>
		{saving ? 'Speichert …' : online ? 'Speichern' : 'Veröffentlichen'}
	</Button>
	<Button
		type="submit"
		form="entry-form"
		name="intent"
		value="draft"
		variant="outline"
		class="{size} rounded-full"
		disabled={saving || uploading}
	>
		{online ? 'Offline nehmen' : 'Als Entwurf speichern'}
	</Button>
{/snippet}

<div class="mb-6 flex flex-wrap items-center justify-between gap-3">
	<div class="flex gap-1 rounded-full bg-white p-1" role="group" aria-label="Ansicht">
		<button
			type="button"
			class={chip(mode === 'edit')}
			aria-pressed={mode === 'edit'}
			onclick={() => (mode = 'edit')}
		>
			Bearbeiten
		</button>
		<button
			type="button"
			class={chip(mode === 'preview')}
			aria-pressed={mode === 'preview'}
			onclick={() => (mode = 'preview')}
		>
			Vorschau
		</button>
	</div>
	{#if mode === 'preview'}
		<div class="flex gap-2">{@render saveButtons('h-11')}</div>
	{/if}
</div>

{#if mode === 'preview'}
	<div class="-mx-4 border-y-2 border-dashed border-ink/20 bg-paper sm:mx-0 sm:border-2">
		{#if isPage}
			<header class="mx-auto max-w-5xl px-4 pt-14 text-center">
				<h1
					class="text-6xl leading-[0.88] font-extrabold text-balance uppercase [font-stretch:75%] sm:text-8xl"
				>
					{preview.title}
				</h1>
				{#if v.excerpt}<p class="mx-auto mt-4 max-w-2xl text-lg text-grey">{v.excerpt}</p>{/if}
			</header>
			<div class="mx-auto max-w-3xl px-4 py-12"><Prose source={v.body} /></div>
		{:else}
			<EntryArticle entry={preview} />
		{/if}
	</div>
{/if}

<form
	id="entry-form"
	method="POST"
	action={isNew ? undefined : '?/save'}
	class="grid grid-cols-1 gap-6 pb-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-0"
	class:hidden={mode === 'preview'}
	use:enhance={({ formData, submitter }) => {
		const intent = submitter instanceof HTMLButtonElement ? submitter.value : '';
		if (intent === 'publish') v.published = true;
		if (intent === 'draft') v.published = false;
		formData.set(FORM_FIELD, JSON.stringify(v));
		saving = true;
		return async ({ result, update }) => {
			await update({ reset: false, invalidateAll: true });
			saving = false;
			if (result.type === 'success') {
				online = v.published;
				toast.success(v.published ? 'Gespeichert und online' : 'Als Entwurf gespeichert');
			}
		};
	}}
>
	<input type="hidden" name={FORM_FIELD} value={JSON.stringify(v)} />

	<div class="grid min-w-0 gap-6">
		<section class="grid gap-4 rounded-2xl bg-white p-5">
			<div class="flex flex-wrap gap-2" role="group" aria-label="Art">
				{#each ENTRY_KINDS as kind (kind)}
					<button
						type="button"
						class={chip(v.kind === kind)}
						aria-pressed={v.kind === kind}
						onclick={() => (v.kind = kind)}
					>
						{KIND_LABELS[kind]}
					</button>
				{/each}
			</div>
			<div class="grid gap-2">
				<Label for="title">Titel</Label>
				<Input
					id="title"
					bind:value={v.title}
					required
					maxlength={120}
					class="h-12 text-lg font-bold"
					placeholder="Ersti-Party 2027"
				/>
			</div>
			<div class="grid gap-2">
				<Label for="excerpt">Kurzbeschreibung</Label>
				<Textarea
					id="excerpt"
					bind:value={v.excerpt}
					maxlength={200}
					rows={2}
					placeholder="Ein Satz für Vorschau und Google."
				/>
			</div>
		</section>

		{#if isEvent}
			<section class="grid gap-4 rounded-2xl bg-white p-5 sm:grid-cols-2">
				<h2 class="font-extrabold sm:col-span-2">Event</h2>
				<div class="grid gap-2">
					<Label for="startsAt">Beginn</Label><Input
						id="startsAt"
						type="datetime-local"
						bind:value={v.startsAt}
						required
					/>
				</div>
				<div class="grid gap-2">
					<Label for="endsAt">Ende (optional)</Label><Input
						id="endsAt"
						type="datetime-local"
						bind:value={v.endsAt}
					/>
				</div>
				<div class="grid gap-2">
					<Label for="location">Ort</Label><Input
						id="location"
						bind:value={v.location}
						maxlength={120}
						placeholder="Cen Nightclub"
					/>
				</div>
				<div class="flex items-center justify-between gap-3 sm:col-span-2">
					<Label for="sellTickets">Ticketverkauf</Label>
					<Switch
						id="sellTickets"
						bind:checked={sellTickets}
						onCheckedChange={(on) => {
							if (!on) v.ticketUrl = '';
						}}
					/>
				</div>
				{#if sellTickets}
					<div class="grid gap-2 sm:col-span-2">
						<Label for="ticketUrl">Link zum Ticketshop</Label><Input
							id="ticketUrl"
							type="url"
							bind:value={v.ticketUrl}
							required
							placeholder="https://tickets.stuv-karlsruhe.de/…"
						/>
					</div>
				{/if}
			</section>
		{/if}

		{#if !isPage}
			<section class="grid gap-3 rounded-2xl bg-white p-5">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h2 class="font-extrabold">Galerie</h2>
					<label
						class="cursor-pointer rounded-full bg-cream px-4 py-2 text-sm font-semibold hover:bg-ink/10"
					>
						Fotos hinzufügen
						<input
							type="file"
							accept="image/*"
							multiple
							class="sr-only"
							onchange={addGallery}
							disabled={uploading}
						/>
					</label>
				</div>
				{#if v.gallery.length}
					<ul class="grid grid-cols-3 gap-2 sm:grid-cols-4">
						{#each v.gallery as id, i (id)}
							<li class="group relative">
								<img src="/media/{id}" alt="" class="aspect-square w-full rounded object-cover" />
								<button
									type="button"
									class="absolute top-1 right-1 rounded-full bg-ink/80 px-2 text-sm text-white"
									aria-label="Foto entfernen"
									onclick={() => v.gallery.splice(i, 1)}
								>
									×
								</button>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text-sm text-grey">Fotos vom Event erscheinen als Galerie unter dem Beitrag.</p>
				{/if}
			</section>
		{/if}

		{#if !isPage}
			<section class="grid gap-4 rounded-2xl bg-white p-5">
				<h2 class="font-extrabold">Karte</h2>
				<div class="flex flex-wrap gap-2" role="group" aria-label="Vorlage">
					{#each CARD_TEMPLATES as t (t)}
						<button
							type="button"
							class={chip(v.card.template === t)}
							aria-pressed={v.card.template === t}
							onclick={() => (v.card.template = t)}
						>
							{TEMPLATE_LABELS[t]}
						</button>
					{/each}
				</div>
				<div class="flex gap-2" role="group" aria-label="Farbe">
					{#each CARD_TONES as tone (tone)}
						<button
							type="button"
							title={TONE_LABELS[tone]}
							aria-label={TONE_LABELS[tone]}
							aria-pressed={v.card.tone === tone}
							class="size-10 rounded-full border-2 transition {TONE_CLASSES[tone]} {v.card.tone ===
							tone
								? 'scale-110 border-ink ring-2 ring-ink ring-offset-2'
								: 'border-ink/10'}"
							onclick={() => (v.card.tone = tone)}
						></button>
					{/each}
				</div>
				<div class="grid gap-2">
					<Label for="headline">
						{v.card.template === 'quote' ? 'Zitat' : 'Text auf der Karte'}
					</Label>
					<Textarea
						id="headline"
						bind:value={v.card.headline}
						maxlength={120}
						rows={2}
						placeholder={v.title || 'Leer = Titel'}
					/>
				</div>
				<div class="grid gap-2">
					<Label for="caption">
						{v.card.template === 'quote' ? 'Von wem?' : 'Zusatzzeile (optional)'}
					</Label>
					<Input id="caption" bind:value={v.card.caption} maxlength={80} />
				</div>
				{#if v.card.template === 'list'}
					<div class="grid gap-2">
						<Label for="items">Punkte (eine Zeile pro Punkt, max. 6)</Label>
						<Textarea
							id="items"
							value={itemsText}
							oninput={(e: Event) => setItems((e.currentTarget as HTMLTextAreaElement).value)}
							rows={6}
						/>
					</div>
				{/if}
				<div class="flex flex-wrap items-center gap-3">
					<label
						class="cursor-pointer rounded-full bg-cream px-4 py-2 text-sm font-semibold hover:bg-ink/10"
					>
						{v.coverId ? 'Foto ersetzen' : 'Foto hochladen'}
						<input
							type="file"
							accept="image/*"
							class="sr-only"
							onchange={setCover}
							disabled={uploading}
						/>
					</label>
					{#if v.coverId}<button
							type="button"
							class="text-sm text-grey underline"
							onclick={() => (v.coverId = null)}
						>
							Foto entfernen
						</button>{/if}
					{#if uploading}<span class="text-sm text-grey">Lädt hoch …</span>{/if}
				</div>
			</section>
		{:else}
			<section class="grid gap-3 rounded-2xl bg-white p-5">
				<h2 class="font-extrabold">Farbe der Kopfzeile</h2>
				<div class="flex gap-2">
					{#each CARD_TONES as tone (tone)}
						<button
							type="button"
							aria-label={TONE_LABELS[tone]}
							aria-pressed={v.card.tone === tone}
							class="size-10 rounded-full border-2 {TONE_CLASSES[tone]} {v.card.tone === tone
								? 'border-ink ring-2 ring-ink ring-offset-2'
								: 'border-ink/10'}"
							onclick={() => (v.card.tone = tone)}
						></button>
					{/each}
				</div>
			</section>
		{/if}

		<section class="grid gap-3 rounded-2xl bg-white p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h2 class="font-extrabold">Text</h2>
				<div class="flex gap-1">
					<button type="button" class={chip(tab === 'write')} onclick={() => (tab = 'write')}>
						Schreiben
					</button>
					<button type="button" class={chip(tab === 'preview')} onclick={() => (tab = 'preview')}>
						Vorschau
					</button>
				</div>
			</div>
			{#if tab === 'write'}
				<Textarea
					bind:value={v.body}
					rows={14}
					class="font-mono text-sm"
					placeholder={BODY_PLACEHOLDER}
				/>
				<div class="flex flex-wrap items-center gap-3 text-sm text-grey">
					<label
						class="cursor-pointer rounded-full bg-cream px-3 py-1.5 font-semibold text-ink hover:bg-ink/10"
					>
						Bild einfügen<input
							type="file"
							accept="image/*"
							class="sr-only"
							onchange={insertImage}
							disabled={uploading}
						/>
					</label>
					<span>Markdown: ## Überschrift, **fett**, [Link](https://…), - Liste</span>
				</div>
			{:else}
				<div class="min-h-40 rounded-xl border p-4">
					<Prose source={v.body || '*Noch kein Text.*'} />
				</div>
			{/if}
		</section>
	</div>

	<aside class="grid content-start gap-4 lg:sticky lg:top-20 lg:self-start">
		{#if !isPage}
			<div class="mx-auto w-60 lg:w-full">
				<PostCard
					card={v.card}
					title={v.title || 'Titel'}
					coverId={v.coverId}
					{startsAt}
					class="shadow-xl"
				/>
			</div>
		{/if}
		<section class="grid gap-4 rounded-2xl bg-white p-5">
			<p class="text-sm font-semibold">
				Status:
				<span class={online ? 'text-red' : 'text-grey'}>{online ? 'Online' : 'Entwurf'}</span>
			</p>
			{#if !isPage}
				<div class="flex items-center justify-between gap-3">
					<Label for="pinned">Oben anpinnen</Label><Switch id="pinned" bind:checked={v.pinned} />
				</div>
			{/if}
			<details class="text-sm">
				<summary class="cursor-pointer text-grey">Adresse (URL)</summary>
				<Input
					class="mt-2"
					bind:value={v.slug}
					placeholder="wird aus dem Titel erzeugt"
					pattern="[a-z0-9-]*"
				/>
			</details>
		</section>
		<div
			class="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-white p-3 lg:static lg:border-0 lg:bg-transparent lg:p-0"
		>
			{@render saveButtons('h-12 text-base')}
			{#if !isNew}
				<Button
					type="submit"
					formaction="?/delete"
					variant="destructive"
					size="lg"
					class="h-12 rounded-full"
					formnovalidate
					onclick={(e: MouseEvent) => {
						if (!confirm('Wirklich löschen? Das kann nicht rückgängig gemacht werden.'))
							e.preventDefault();
					}}
				>
					Löschen
				</Button>
			{/if}
		</div>
	</aside>
</form>
