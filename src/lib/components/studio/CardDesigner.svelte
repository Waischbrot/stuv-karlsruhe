<!--
  Designs the feed thumbnail (post card). Every template is shown as a live preview with
  the current text, so you pick by looking. Photo cards get a focus point for the 4:5 crop.
-->
<script lang="ts">
	import PostCard from '#lib/components/site/PostCard.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import {
		CARD_TEMPLATES,
		CARD_TONES,
		TEMPLATE_LABELS,
		TONE_LABELS,
		type Card
	} from '#lib/content/card.ts';
	import { TONE_CLASSES } from '#lib/content/tones.ts';

	type Props = {
		card: Card;
		coverId: string | null;
		title: string;
		startsAt: Date | null;
		upload: (file: File) => Promise<string | undefined>;
		uploading?: boolean;
	};
	let {
		card = $bindable(),
		coverId = $bindable(),
		title,
		startsAt,
		upload,
		uploading = false
	}: Props = $props();

	let itemsText = $state(card.items.join('\n'));
	let isPhoto = $derived(card.template === 'photo');
	let showsText = $derived(!isPhoto || card.overlay);

	function setItems(text: string) {
		itemsText = text;
		card.items = text
			.split('\n')
			.map((s) => s.trim())
			.filter(Boolean)
			.slice(0, 6);
	}

	async function setPhoto(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		const id = file && (await upload(file));
		if (id) {
			coverId = id;
			card.focus = { x: 50, y: 50 };
		}
	}

	function setFocus(e: MouseEvent & { currentTarget: HTMLElement }) {
		const r = e.currentTarget.getBoundingClientRect();
		card.focus = {
			x: Math.round(((e.clientX - r.left) / r.width) * 100),
			y: Math.round(((e.clientY - r.top) / r.height) * 100)
		};
	}

	function nudgeFocus(e: KeyboardEvent) {
		const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[
			e.key
		];
		if (!d) return;
		e.preventDefault();
		const clamp = (n: number) => Math.min(100, Math.max(0, n));
		card.focus = { x: clamp(card.focus.x + d[0]), y: clamp(card.focus.y + d[1]) };
	}

	const fieldLabel = $derived(
		card.template === 'quote'
			? 'Zitat'
			: card.template === 'list'
				? 'Überschrift'
				: 'Text auf der Karte'
	);
</script>

<div class="grid gap-6">
	<fieldset>
		<legend class="mb-3 text-sm font-semibold">Vorlage</legend>
		<div class="grid grid-cols-4 gap-2 sm:gap-3">
			{#each CARD_TEMPLATES as t (t)}
				<button
					type="button"
					class="group text-left"
					aria-pressed={card.template === t}
					onclick={() => (card.template = t)}
				>
					<div
						class="pointer-events-none outline-offset-2 transition {card.template === t
							? 'outline-3 outline-red'
							: 'opacity-70 outline-0 group-hover:opacity-100'}"
					>
						<PostCard card={{ ...card, template: t }} {title} {coverId} {startsAt} />
					</div>
					<span
						class="mt-1.5 block text-center text-xs font-semibold {card.template === t
							? 'text-red'
							: ''}"
					>
						{TEMPLATE_LABELS[t]}
					</span>
				</button>
			{/each}
		</div>
	</fieldset>

	{#if isPhoto}
		<div class="grid gap-3">
			<p class="text-sm font-semibold">Foto</p>
			{#if coverId}
				<div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
					<button
						type="button"
						class="relative block w-full cursor-crosshair"
						onclick={setFocus}
						onkeydown={nudgeFocus}
						aria-label="Wichtigsten Bildbereich wählen (Pfeiltasten verschieben)"
					>
						<img src="/media/{coverId}" alt="" class="block w-full" />
						<span
							aria-hidden="true"
							class="pointer-events-none absolute size-8 -translate-1/2 border-3 border-white shadow-[0_0_0_2px_#161616]"
							style:left="{card.focus.x}%"
							style:top="{card.focus.y}%"
						></span>
					</button>
					<div class="grid gap-2 text-sm text-grey sm:w-44">
						<p>Tipp auf den wichtigsten Bildbereich. Er bleibt im Ausschnitt sichtbar.</p>
						<label class="cursor-pointer font-semibold text-ink underline underline-offset-4">
							Foto ersetzen
							<input
								type="file"
								accept="image/*"
								class="sr-only"
								onchange={setPhoto}
								disabled={uploading}
							/>
						</label>
						<button
							type="button"
							class="text-left underline underline-offset-4"
							onclick={() => (coverId = null)}
						>
							Foto entfernen
						</button>
					</div>
				</div>
				<div class="flex items-center justify-between gap-3">
					<Label for="overlay">Text auf dem Foto</Label>
					<Switch id="overlay" bind:checked={card.overlay} class="data-unchecked:bg-grey/60" />
				</div>
			{:else}
				<label
					class="flex cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-ink/30 px-4 py-10 text-center hover:border-ink"
				>
					<span class="font-semibold">{uploading ? 'Lädt hoch …' : 'Foto hochladen'}</span>
					<span class="text-sm text-grey">Hochformat wirkt am besten. Bis 15 MB.</span>
					<input
						type="file"
						accept="image/*"
						class="sr-only"
						onchange={setPhoto}
						disabled={uploading}
					/>
				</label>
			{/if}
		</div>
	{/if}

	{#if !isPhoto || !coverId || card.overlay}
		<fieldset>
			<legend class="mb-3 text-sm font-semibold">
				Farbe{isPhoto && coverId ? ' (nur ohne Foto sichtbar)' : ''}
			</legend>
			<div class="flex flex-wrap gap-2">
				{#each CARD_TONES as tone (tone)}
					<button
						type="button"
						title={TONE_LABELS[tone]}
						aria-label={TONE_LABELS[tone]}
						aria-pressed={card.tone === tone}
						class="size-10 border-2 transition {TONE_CLASSES[tone]} {card.tone === tone
							? 'border-ink outline-2 outline-offset-2 outline-ink'
							: 'border-ink/15 hover:border-ink'}"
						onclick={() => (card.tone = tone)}
					></button>
				{/each}
			</div>
		</fieldset>
	{/if}

	{#if showsText}
		<div class="grid gap-4 sm:grid-cols-2">
			<div class="grid gap-2 sm:col-span-2">
				<Label for="headline">{fieldLabel}</Label>
				<Textarea
					id="headline"
					bind:value={card.headline}
					maxlength={120}
					rows={2}
					placeholder={title || 'Leer = Titel des Beitrags'}
				/>
				<p class="text-xs text-grey">
					Leer lassen, dann steht der Titel drauf. Lange Texte werden automatisch kleiner.
				</p>
			</div>
			<div class="grid gap-2 sm:col-span-2">
				<Label for="caption">
					{card.template === 'quote' ? 'Von wem?' : 'Zusatzzeile (optional)'}
				</Label>
				<Input id="caption" bind:value={card.caption} maxlength={80} />
			</div>
			{#if card.template === 'list'}
				<div class="grid gap-2 sm:col-span-2">
					<Label for="items">Punkte, einer pro Zeile (max. 6)</Label>
					<Textarea
						id="items"
						value={itemsText}
						oninput={(e: Event) => setItems((e.currentTarget as HTMLTextAreaElement).value)}
						rows={6}
					/>
				</div>
			{/if}
		</div>
	{/if}
</div>
