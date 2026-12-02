<!--
  Full-screen viewer for the uploaded images inside an article body (native <dialog>).
  Wrap the content: every /media/ image in it becomes clickable and keyboard focusable.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	let dialog: HTMLDialogElement | undefined = $state();
	let images = $state<{ src: string; alt: string }[]>([]);
	let current = $state(0);

	const step = (d: number) => (current = (current + d + images.length) % images.length);

	function lightbox(node: HTMLElement) {
		const find = () => [...node.querySelectorAll<HTMLImageElement>('img[src^="/media/"]')];
		const open = (img: HTMLImageElement) => {
			const all = find();
			images = all.map((i) => ({ src: i.getAttribute('src')!, alt: i.alt }));
			current = Math.max(0, all.indexOf(img));
			dialog?.showModal();
		};
		const prepare = () => {
			for (const img of find()) {
				img.tabIndex = 0;
				img.role = 'button';
				img.classList.add('cursor-zoom-in');
				if (!img.ariaLabel) img.ariaLabel = 'Bild groß anzeigen';
			}
		};
		const onClick = (e: MouseEvent) => {
			const img = (e.target as HTMLElement).closest<HTMLImageElement>('img[src^="/media/"]');
			if (img) open(img);
		};
		const onKey = (e: KeyboardEvent) => {
			const img = e.target as HTMLElement;
			if (img instanceof HTMLImageElement && (e.key === 'Enter' || e.key === ' ')) {
				e.preventDefault();
				open(img);
			}
		};
		const observer = new MutationObserver(prepare);
		prepare();
		observer.observe(node, { childList: true, subtree: true });
		node.addEventListener('click', onClick);
		node.addEventListener('keydown', onKey);
		return {
			destroy() {
				observer.disconnect();
				node.removeEventListener('click', onClick);
				node.removeEventListener('keydown', onKey);
			}
		};
	}
</script>

<div use:lightbox>{@render children()}</div>

<dialog
	bind:this={dialog}
	class="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-ink/90"
	aria-label="Bildansicht"
	onkeydown={(e) => {
		if (e.key === 'ArrowRight') step(1);
		if (e.key === 'ArrowLeft') step(-1);
	}}
	onclick={(e) => {
		if (e.target === dialog) dialog?.close();
	}}
>
	{#if images[current]}
		<img
			src={images[current].src}
			alt={images[current].alt}
			class="max-h-[85svh] max-w-[92vw] object-contain"
		/>
	{/if}
	<div class="mt-3 flex items-center justify-center gap-6 font-hand text-2xl text-white">
		{#if images.length > 1}
			<button type="button" onclick={() => step(-1)} aria-label="Vorheriges Bild">← zurück</button>
			<span>{current + 1} / {images.length}</span>
			<button type="button" onclick={() => step(1)} aria-label="Nächstes Bild">weiter →</button>
		{/if}
		<button type="button" onclick={() => dialog?.close()}>schließen</button>
	</div>
</dialog>
