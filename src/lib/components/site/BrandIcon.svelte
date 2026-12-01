<!-- Small monochrome brand glyphs (inherit currentColor). Lucide ships no brand icons. -->
<script lang="ts">
	let { name, class: className = 'size-4' }: { name: 'instagram' | 'whatsapp'; class?: string } =
		$props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true" class="inline-block shrink-0 {className}" fill="none">
	{#if name === 'instagram'}
		<rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="2" />
		<circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="2" />
		<circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" />
	{:else}
		<path
			d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"
			stroke="currentColor"
			stroke-width="2"
			stroke-linejoin="round"
		/>
		<path
			d="M9.1 7.9c.3-.4.7-.4 1-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.3 0 .5-.1.7l-.5.6c.5 1 1.3 1.8 2.3 2.3l.6-.5c.2-.2.4-.2.7-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .7-.4 1-.6.4-1.7.6-3.2-.1-1.6-.8-2.9-2.1-3.7-3.7-.7-1.5-.5-2.6-.1-3.2Z"
			fill="currentColor"
		/>
	{/if}
</svg>
