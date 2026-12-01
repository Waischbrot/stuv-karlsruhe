<script lang="ts">
	import { onMount } from 'svelte';

	let { to }: { to: Date } = $props();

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

<div class="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label="Countdown">
	{#each parts as part (part.label)}
		<div class="rounded-2xl bg-white/15 px-2 py-3 text-center backdrop-blur sm:py-4">
			<span class="block text-4xl font-extrabold tabular-nums sm:text-6xl">
				{String(part.value).padStart(2, '0')}
			</span>
			<span class="text-xs font-medium opacity-80">{part.label}</span>
		</div>
	{/each}
</div>
