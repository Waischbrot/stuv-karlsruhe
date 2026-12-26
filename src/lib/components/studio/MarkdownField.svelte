<!--
  Markdown editor with a toolbar for the common things (heading, bold, link, list, images).
  Images are uploaded and inserted at the cursor: one image as a figure with caption,
  several at once as a row side by side.
-->
<script lang="ts">
	import Prose from '#lib/components/site/Prose.svelte';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';

	type Props = {
		value: string;
		upload: (file: File) => Promise<string | undefined>;
		uploading?: boolean;
		placeholder?: string;
	};
	let { value = $bindable(), upload, uploading = false, placeholder = '' }: Props = $props();

	let ref = $state<HTMLTextAreaElement | null>(null);
	let tab = $state<'write' | 'preview'>('write');

	/** Wraps the selection (or a placeholder) and keeps it selected for typing over. */
	function wrap(before: string, after = before, fallback = 'Text') {
		if (!ref) return;
		const { selectionStart: s, selectionEnd: e } = ref;
		const picked = value.slice(s, e) || fallback;
		value = value.slice(0, s) + before + picked + after + value.slice(e);
		requestAnimationFrame(() => {
			ref?.focus();
			ref?.setSelectionRange(s + before.length, s + before.length + picked.length);
		});
	}

	/** Puts a prefix at the start of each selected line (headings, lists). */
	function linePrefix(prefix: string) {
		if (!ref) return;
		const s = value.lastIndexOf('\n', ref.selectionStart - 1) + 1;
		const e = ref.selectionEnd;
		const lines = value.slice(s, e) || 'Text';
		const next = lines
			.split('\n')
			.map((l) => prefix + l.replace(/^(#+ |- )/, ''))
			.join('\n');
		value = value.slice(0, s) + next + value.slice(e);
		requestAnimationFrame(() => ref?.focus());
	}

	/** Inserts a block on its own paragraph at the cursor and returns where it starts. */
	function insertBlock(block: string): number {
		const at = ref?.selectionEnd ?? value.length;
		const before = value.slice(0, at).replace(/\s*$/, '');
		const after = value.slice(at).replace(/^\s*/, '');
		value = [before, block, after].filter(Boolean).join('\n\n') + (after ? '' : '\n');
		return before ? before.length + 2 : 0;
	}

	const CAPTION = 'Bildunterschrift';

	async function addImages(e: Event & { currentTarget: HTMLInputElement }) {
		const input = e.currentTarget;
		const ids: string[] = [];
		for (const file of Array.from(input.files ?? [])) {
			const id = await upload(file);
			if (id) ids.push(id);
		}
		input.value = '';
		if (ids.length === 1) {
			// Empty alt text; the caption placeholder is selected so you can type over it.
			const block = `![](/media/${ids[0]} "${CAPTION}")`;
			const start = insertBlock(block) + block.indexOf(CAPTION);
			requestAnimationFrame(() => {
				ref?.focus();
				ref?.setSelectionRange(start, start + CAPTION.length);
			});
		} else if (ids.length) insertBlock(ids.map((id) => `![](/media/${id})`).join('\n'));
	}

	const tool =
		'h-9 min-w-9 px-2.5 text-sm font-semibold transition hover:bg-ink hover:text-white disabled:opacity-40';
	const tabBtn = (on: boolean) =>
		`px-3 py-1.5 text-sm font-semibold transition ${on ? 'bg-ink text-white' : 'hover:bg-ink/10'}`;
</script>

<div class="border-2 border-ink bg-white">
	<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink p-1.5">
		<div class="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Formatierung">
			{#if tab === 'write'}
				<button
					type="button"
					class={tool}
					onclick={() => linePrefix('## ')}
					title="Zwischenüberschrift"
				>
					H
				</button>
				<button type="button" class="{tool} font-extrabold" onclick={() => wrap('**')} title="Fett">
					B
				</button>
				<button type="button" class="{tool} italic" onclick={() => wrap('*')} title="Kursiv">
					I
				</button>
				<button
					type="button"
					class={tool}
					onclick={() => wrap('[', '](https://)', 'Linktext')}
					title="Link"
				>
					Link
				</button>
				<button type="button" class={tool} onclick={() => linePrefix('- ')} title="Liste">
					Liste
				</button>
				<label class="{tool} inline-flex cursor-pointer items-center" title="Bilder einfügen">
					{uploading ? 'Lädt …' : 'Bilder'}
					<input
						type="file"
						accept="image/*"
						multiple
						class="sr-only"
						onchange={addImages}
						disabled={uploading}
					/>
				</label>
			{/if}
		</div>
		<div class="flex">
			<button type="button" class={tabBtn(tab === 'write')} onclick={() => (tab = 'write')}>
				Schreiben
			</button>
			<button type="button" class={tabBtn(tab === 'preview')} onclick={() => (tab = 'preview')}>
				Vorschau
			</button>
		</div>
	</div>
	{#if tab === 'write'}
		<Textarea
			bind:ref
			bind:value
			rows={18}
			class="min-h-80 resize-y rounded-none border-0 font-mono text-sm shadow-none focus-visible:ring-0"
			{placeholder}
		/>
	{:else}
		<div class="min-h-80 p-5"><Prose source={value || '*Noch kein Text.*'} /></div>
	{/if}
</div>
<p class="mt-2 text-sm text-grey">
	Mehrere Bilder auf einmal hochladen ergibt eine Bilderreihe. Text in Anführungszeichen hinter dem
	Bild ist die Bildunterschrift. In die eckigen Klammern kannst du schreiben, was auf dem Bild zu
	sehen ist, das hilft Menschen mit Screenreader.
</p>
