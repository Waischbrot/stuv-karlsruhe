<!-- Renders markdown produced by renderMarkdown() (already escaped/sanitised). -->
<script lang="ts">
	import { renderMarkdown } from '#lib/content/markdown.ts';
	let { source, class: className = '' }: { source: string; class?: string } = $props();
</script>

<div
	class="prose prose-lg max-w-none prose-stone prose-headings:font-extrabold prose-headings:tracking-tight prose-a:text-red prose-a:underline-offset-4 prose-figcaption:text-grey {className}"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitised by renderMarkdown -->
	{@html renderMarkdown(source)}
</div>
