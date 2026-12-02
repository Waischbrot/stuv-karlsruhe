<!--
  Krokki, the StuV mascot (artwork from the StuV Instagram). Pre-rendered sticker poses
  built by scripts/build-mascot.mjs. Use sparingly: at most one per page.
-->
<script lang="ts">
	import { POSES } from '#lib/content/krokki.ts';
	import { cn } from '#lib/utils.ts';

	let {
		pose = 'cards',
		text,
		class: className = ''
	}: { pose?: string; text?: string; class?: string } = $props();
</script>

{#if POSES[pose]}
	<div class={cn('relative', className)}>
		<img
			src="/img/croc/{pose}.webp"
			alt="Krokki, das Krokodil der StuV"
			width={POSES[pose][0]}
			height={POSES[pose][1]}
			loading="lazy"
			class="h-auto w-full select-none"
			draggable="false"
		/>
		{#if pose === 'sign' && text}
			<span
				class="[container-type:inline-size] absolute inset-x-[9%] bottom-[12%] flex h-[24%] -rotate-[4deg] items-center justify-center text-center font-hand text-[clamp(0.9rem,7cqw,1.6rem)] leading-none text-ink"
			>
				{text}
			</span>
		{/if}
	</div>
{/if}
