<!-- Handwritten annotation with a sketched arrow, like the notes on Canva posts. -->
<script lang="ts">
	type Dir = 'down' | 'down-left' | 'down-right' | 'left' | 'right';
	let {
		text,
		arrow = 'down',
		class: className = ''
	}: { text: string; arrow?: Dir; class?: string } = $props();

	const paths: Record<Dir, string> = {
		down: 'M30 4 C24 22 34 36 30 54 M22 44 L30 56 L38 46',
		'down-left': 'M52 6 C40 16 22 26 12 48 M8 36 L11 50 L24 46',
		'down-right': 'M8 6 C20 16 38 26 48 48 M36 46 L49 50 L52 36',
		left: 'M56 30 C40 22 22 34 6 30 M16 22 L5 30 L16 38',
		right: 'M4 30 C20 22 38 34 54 30 M44 22 L55 30 L44 38'
	};
	const vertical = $derived(arrow.startsWith('down'));
</script>

<span
	class="inline-flex items-center gap-1 font-hand leading-tight {vertical
		? 'flex-col'
		: ''} {className}"
>
	{#if arrow === 'right' || vertical}<span>{text}</span>{/if}
	<svg
		aria-hidden="true"
		viewBox="0 0 60 60"
		class="size-10 shrink-0"
		fill="none"
		stroke="currentColor"
		stroke-width="2.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d={paths[arrow]} />
	</svg>
	{#if arrow === 'left'}<span>{text}</span>{/if}
</span>
