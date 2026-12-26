<!-- Renders markdown produced by renderMarkdown() (already escaped/sanitised). -->
<script lang="ts">
	import { renderMarkdown } from '#lib/content/markdown.ts';
	let { source, class: className = '' }: { source: string; class?: string } = $props();
</script>

<div
	class="prose prose-lg max-w-none min-w-0 prose-stone prose-headings:font-extrabold prose-headings:tracking-tight prose-a:text-red prose-a:underline-offset-4 prose-figcaption:text-grey {className}"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitised by renderMarkdown -->
	{@html renderMarkdown(source)}
</div>

<style>
	/* Long URLs and e-mail addresses must wrap instead of widening the page on phones. */
	.prose :global(:where(a, p, li, td, th)) {
		overflow-wrap: anywhere;
	}
	/* Wide tables scroll inside themselves (markdown output has no wrapper element). */
	.prose :global(table) {
		display: block;
		max-width: 100%;
		overflow-x: auto;
	}
</style>
