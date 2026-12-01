<!-- Thin top bar during slow navigations, so clicks feel instant instead of "stuck". -->
<script lang="ts">
	import { navigating } from '$app/state';

	let visible = $state(false);
	$effect(() => {
		if (!navigating.to) {
			visible = false;
			return;
		}
		const t = setTimeout(() => (visible = true), 120);
		return () => clearTimeout(t);
	});
</script>

{#if visible}
	<div class="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden" aria-hidden="true">
		<div class="h-full w-1/3 animate-[nav-progress_0.9s_ease-in-out_infinite] bg-red"></div>
	</div>
{/if}

<style>
	@keyframes -global-nav-progress {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(300%);
		}
	}
</style>
