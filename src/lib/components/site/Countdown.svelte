<script lang="ts">
	import { onMount } from 'svelte';

	let { to, centered = false }: { to: Date; centered?: boolean } = $props();

	let now = $state(Date.now());
	onMount(() => {
		const timer = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(timer);
	});

	let parts = $derived.by(() => {
		const s = Math.max(0, Math.floor((to.getTime() - now) / 1000));
		return [
			{ value: Math.floor(s / 86400), label: 'Tage' },
			{ value: Math.floor((s % 86400) / 3600), label: 'Std' },
			{ value: Math.floor((s % 3600) / 60), label: 'Min' },
			{ value: s % 60, label: 'Sek' }
		];
	});
</script>

<div
	class="flex items-start justify-center gap-3 sm:gap-5 {centered ? '' : 'md:justify-start'}"
	role="timer"
	aria-label="Countdown"
>
	{#each parts as part, i (part.label)}
		{#if i > 0}<span
				aria-hidden="true"
				class="text-5xl leading-none font-extrabold text-red sm:text-7xl"
			>
				:
			</span>{/if}
		<div class="text-center">
			<span
				class="block text-5xl leading-none font-extrabold [font-stretch:75%] tabular-nums sm:text-7xl"
			>
				{String(part.value).padStart(2, '0')}
			</span>
			<span class="mt-1 block text-xs font-semibold tracking-widest text-grey uppercase">
				{part.label}
			</span>
		</div>
	{/each}
</div>
