<!--
  Editor for posts, events and info pages, in the order you work:
  basics → event facts → text with images → feed thumbnail. The side column shows the
  thumbnail as it appears in the feed. "Vorschau" shows the finished page.
  The whole form state lives in `v` and is submitted as one JSON field; the server
  validates it with entryInputSchema.
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import EntryArticle from '#lib/components/site/EntryArticle.svelte';
	import FeedItem from '#lib/components/site/FeedItem.svelte';
	import Prose from '#lib/components/site/Prose.svelte';
	import CardDesigner from './CardDesigner.svelte';
	import MarkdownField from './MarkdownField.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { ENTRY_KINDS, KIND_LABELS } from '#lib/content/entry.ts';
	import { FORM_FIELD, type EntryFormValues } from '#lib/content/entry-form.ts';
	import { parseBerlinLocal } from '#lib/content/time.ts';

	type Props = {
		initial: EntryFormValues;
		isNew?: boolean;
		/** Info page linked from the site menu: address and kind stay fixed. */
		navPage?: boolean;
	};
	const BODY_PLACEHOLDER =
		'Erzähl, worum es geht.\n\n## Zwischenüberschrift\n\nText mit **fett** und [Links](https://…).\n\n- Liste';
	let { initial, isNew = false, navPage = false }: Props = $props();

	// The editor works on its own copy of the initial values.
	// svelte-ignore state_referenced_locally
	let v = $state(structuredClone(initial));
	let saving = $state(false);
	let uploading = $state(false);
	// svelte-ignore state_referenced_locally
	let sellTickets = $state(Boolean(initial.ticketUrl));
	/** Whole editor: form or a preview of the finished page. */
	let mode = $state<'edit' | 'preview'>('edit');
	/** Online state as stored on the server; decides which buttons are shown. */
	// svelte-ignore state_referenced_locally
	let online = $state(!isNew && initial.published);

	let isEvent = $derived(v.kind === 'event');
	let isPage = $derived(v.kind === 'page');
	let startsAt = $derived(isEvent ? parseBerlinLocal(v.startsAt) : null);
	let title = $derived(v.title || 'Titel');
	let article = $derived({
		kind: v.kind,
		title,
		excerpt: v.excerpt,
		body: v.body,
		startsAt,
		endsAt: isEvent ? parseBerlinLocal(v.endsAt) : null,
		location: v.location,
		ticketUrl: v.ticketUrl || null,
		publishedAt: online ? new Date() : null
	});
	let feedEntry = $derived({
		slug: v.slug,
		title,
		kind: v.kind,
		card: v.card,
		coverId: v.coverId,
		startsAt,
		publishedAt: new Date()
	});

	// After creating, the server redirects here with ?saved: toast once, then drop the flag
	// so reloads and later saves do not repeat it.
	onMount(() => {
		if (!page.url.searchParams.has('saved')) return;
		toast.success(initial.published ? 'Gespeichert und online' : 'Als Entwurf gespeichert');
		const url = new URL(page.url.href);
		url.searchParams.delete('saved');
		void replaceState(url, page.state);
	});

	async function upload(file: File): Promise<string | undefined> {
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

	const seg = (on: boolean) =>
		`px-4 py-2 text-sm font-semibold transition ${on ? 'bg-ink text-white' : 'hover:bg-ink/10'}`;
	const panel = 'grid gap-5 bg-white p-5 sm:p-6';
	const heading = 'text-xl font-extrabold uppercase [font-stretch:75%]';
</script>

{#snippet saveButtons(size: string)}
	<Button
		type="submit"
		form="entry-form"
		name="intent"
		value={online ? 'keep' : 'publish'}
		class="{size} flex-1 rounded-none"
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
		class="{size} rounded-none"
		disabled={saving || uploading}
	>
		{online ? 'Offline nehmen' : 'Als Entwurf speichern'}
	</Button>
{/snippet}

<div class="mb-6 flex flex-wrap items-center justify-between gap-3">
	<div class="flex border-2 border-ink bg-white" role="group" aria-label="Ansicht">
		<button
			type="button"
			class={seg(mode === 'edit')}
			aria-pressed={mode === 'edit'}
			onclick={() => (mode = 'edit')}
		>
			Bearbeiten
		</button>
		<button
			type="button"
			class={seg(mode === 'preview')}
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
					{title}
				</h1>
				{#if v.excerpt}<p class="mx-auto mt-4 max-w-2xl text-lg text-grey">{v.excerpt}</p>{/if}
			</header>
			<div class="mx-auto max-w-3xl px-4 py-12"><Prose source={v.body} /></div>
		{:else}
			<EntryArticle entry={article} />
		{/if}
	</div>
{/if}

<form
	id="entry-form"
	method="POST"
	action={isNew ? undefined : '?/save'}
	class="grid grid-cols-1 gap-6 pb-28 lg:grid-cols-[minmax(0,1fr)_320px] lg:pb-0"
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
			} else if (result.type === 'failure') {
				toast.error(
					typeof result.data?.error === 'string' ? result.data.error : 'Speichern fehlgeschlagen'
				);
			} else if (result.type === 'error') {
				toast.error('Speichern fehlgeschlagen');
			}
		};
	}}
>
	<input type="hidden" name={FORM_FIELD} value={JSON.stringify(v)} />

	<div class="grid min-w-0 gap-6">
		<section class={panel}>
			<div class="flex w-fit border-2 border-ink" role="group" aria-label="Art">
				{#each ENTRY_KINDS as kind (kind)}
					<button
						type="button"
						class="{seg(v.kind === kind)} disabled:pointer-events-none disabled:opacity-40"
						aria-pressed={v.kind === kind}
						disabled={navPage && kind !== v.kind}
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
					class="h-12 rounded-none text-lg font-bold"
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
					class="rounded-none"
					placeholder="Ein bis zwei Sätze. Stehen unter dem Titel, bei Google und in WhatsApp-Vorschauen."
				/>
			</div>
		</section>

		{#if isEvent}
			<section class="{panel} sm:grid-cols-2">
				<h2 class="{heading} sm:col-span-2">Event</h2>
				<div class="grid gap-2">
					<Label for="startsAt">Beginn</Label>
					<Input id="startsAt" type="datetime-local" bind:value={v.startsAt} required />
				</div>
				<div class="grid gap-2">
					<Label for="endsAt">Ende (optional)</Label>
					<Input id="endsAt" type="datetime-local" bind:value={v.endsAt} />
				</div>
				<div class="grid gap-2 sm:col-span-2">
					<Label for="location">Ort</Label>
					<Input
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
						class="data-unchecked:bg-grey/60"
						bind:checked={sellTickets}
						onCheckedChange={(on) => {
							if (!on) v.ticketUrl = '';
						}}
					/>
				</div>
				{#if sellTickets}
					<div class="grid gap-2 sm:col-span-2">
						<Label for="ticketUrl">Link zum Ticketshop</Label>
						<Input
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

		<section class={panel}>
			<h2 class={heading}>Text und Bilder</h2>
			<MarkdownField bind:value={v.body} {upload} {uploading} placeholder={BODY_PLACEHOLDER} />
		</section>

		{#if !isPage}
			<section class={panel}>
				<div>
					<h2 class={heading}>Vorschaubild im Feed</h2>
					<p class="mt-1 text-sm text-grey">
						So erscheint der Beitrag in den News und auf der Startseite. Auf der Beitragsseite
						selbst ist es nicht zu sehen.
					</p>
				</div>
				<CardDesigner
					bind:card={v.card}
					bind:coverId={v.coverId}
					{title}
					{startsAt}
					{upload}
					{uploading}
				/>
			</section>
		{/if}
	</div>

	<aside class="grid content-start gap-4 lg:sticky lg:top-20 lg:self-start">
		{#if !isPage}
			<div class="mx-auto w-56 lg:w-full">
				<p class="mb-3 text-sm font-semibold text-grey">Im Feed</p>
				<FeedItem entry={feedEntry} href={null} />
			</div>
		{/if}
		<section class="grid gap-4 bg-white p-5">
			<p class="text-sm font-semibold">
				Status:
				<span class={online ? 'text-red' : 'text-grey'}>{online ? 'Online' : 'Entwurf'}</span>
			</p>
			{#if !isPage}
				<div class="flex items-center justify-between gap-3">
					<Label for="pinned">Oben anpinnen</Label>
					<Switch id="pinned" bind:checked={v.pinned} class="data-unchecked:bg-grey/60" />
				</div>
			{/if}
			<details class="text-sm">
				<summary class="cursor-pointer text-grey">Adresse (URL)</summary>
				<Input
					class="mt-2"
					bind:value={v.slug}
					placeholder="wird aus dem Titel erzeugt"
					pattern="[a-z0-9\-]*"
					title="Nur a–z, 0–9 und Bindestriche"
					readonly={navPage}
					aria-describedby={navPage ? 'slug-locked' : undefined}
				/>
				{#if navPage}
					<p id="slug-locked" class="mt-2 text-grey">
						Die Seite ist im Menü verlinkt, deshalb bleibt die Adresse gleich.
					</p>
				{/if}
			</details>
		</section>
		<div
			class="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-white p-3 lg:static lg:border-0 lg:bg-transparent lg:p-0"
		>
			{@render saveButtons('h-12 text-base')}
			{#if !isNew && !navPage}
				<Button
					type="submit"
					formaction="?/delete"
					variant="destructive"
					size="lg"
					class="h-12 rounded-none"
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
