<!-- Photo gallery for posts/events. Click opens a full-screen viewer (native <dialog>). -->
<script lang="ts">
	let { images }: { images: string[] } = $props();
	let dialog: HTMLDialogElement | undefined = $state();
	let current = $state(0);

	function open(i: number) {
		current = i;
		dialog?.showModal();
	}
	const step = (d: number) => (current = (current + d + images.length) % images.length);
</script>

<div class="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
	{#each images as id, i (id)}
		<button
			type="button"
			class="block w-full overflow-hidden"
			onclick={() => open(i)}
			aria-label="Foto {i + 1} öffnen"
		>
			<img
				src="/media/{id}"
				alt=""
				loading="lazy"
				class="w-full transition duration-300 hover:scale-[1.03]"
			/>
		</button>
	{/each}
</div>

<dialog
	bind:this={dialog}
	class="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-ink/90"
	onkeydown={(e) => {
		if (e.key === 'ArrowRight') step(1);
		if (e.key === 'ArrowLeft') step(-1);
	}}
	onclick={(e) => {
		if (e.target === dialog) dialog?.close();
	}}
>
	<img src="/media/{images[current]}" alt="" class="max-h-[85svh] max-w-[92vw] object-contain" />
	<div class="mt-3 flex items-center justify-center gap-6 font-hand text-2xl text-white">
		<button type="button" onclick={() => step(-1)} aria-label="Vorheriges Foto">← zurück</button>
		<span>{current + 1} / {images.length}</span>
		<button type="button" onclick={() => step(1)} aria-label="Nächstes Foto">weiter →</button>
		<button type="button" onclick={() => dialog?.close()} aria-label="Schließen">schließen</button>
	</div>
</dialog>
