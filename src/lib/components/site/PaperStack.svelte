<!-- Stacked paper sheets held by a binder clip (Canva-style note). Wraps any content. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { children, class: className = '' }: { children: Snippet; class?: string } = $props();
</script>

<div class="relative {className}">
	<div
		aria-hidden="true"
		class="absolute inset-0 translate-x-2 translate-y-3 rotate-[2.5deg] bg-[#efece3] shadow-md"
	></div>
	<div
		aria-hidden="true"
		class="absolute inset-0 -translate-x-1 translate-y-1 rotate-[-2deg] bg-[#f6f4ee] shadow-md"
	></div>
	<div class="relative bg-[#fdfcf9] p-6 shadow-xl sm:p-10">
		{@render children()}
	</div>
	<svg aria-hidden="true" viewBox="0 0 60 70" class="absolute -top-9 left-10 w-14 sm:left-16">
		<path
			d="M18 40 C16 10 26 4 30 4 C34 4 44 10 42 40"
			fill="none"
			stroke="#9aa1a6"
			stroke-width="3.5"
		/>
		<path
			d="M24 40 C23 18 27 12 30 12 C33 12 37 18 36 40"
			fill="none"
			stroke="#c3c8cc"
			stroke-width="2.5"
		/>
		<path d="M6 40 H54 L50 66 H10 Z" fill="#161616" />
		<path d="M10 44 H50" stroke="#3a3a3a" stroke-width="2" />
	</svg>
</div>
