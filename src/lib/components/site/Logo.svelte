<script lang="ts">
	/** `light` = variant with light text for dark backgrounds. */
	let { class: className = 'h-10', light = false }: { class?: string; light?: boolean } = $props();
</script>

<img
	src={light ? '/logo-stuv-light.png' : '/logo-stuv.png'}
	alt="StuV Studierenden-Vertretung Karlsruhe"
	width="600"
	height="200"
	class="w-auto {className}"
/>
