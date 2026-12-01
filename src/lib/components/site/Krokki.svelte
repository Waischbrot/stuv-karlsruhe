<!--
  Krokki, the StuV mascot (artwork from the StuV Instagram). Pre-rendered sticker poses
  built by scripts/build-mascot.mjs. Use sparingly: at most one per page.
-->
<script lang="ts">
	import { cn } from '#lib/utils.ts';
	export type Pose = 'peek' | 'helmet' | 'sign' | 'letter' | 'ball' | 'party';
	const SIZES: Record<Pose, [number, number]> = {
		peek: [520, 408],
		helmet: [520, 554],
		sign: [520, 450],
		letter: [520, 477],
		ball: [520, 486],
		party: [520, 542]
	};

	let {
		pose = 'peek',
		text,
		class: className = ''
	}: { pose?: Pose; text?: string; class?: string } = $props();
</script>

<div class={cn('relative', className)}>
	<img
		src="/img/croc/{pose}.webp"
		alt="Krokki, das Krokodil der StuV"
		width={SIZES[pose][0]}
		height={SIZES[pose][1]}
		loading="lazy"
		class="h-auto w-full select-none"
		draggable="false"
	/>
	{#if pose === 'sign' && text}
		<span
			class="[container-type:inline-size] absolute inset-x-[9%] bottom-[11%] flex h-[24%] -rotate-[4deg] items-center justify-center text-center font-hand text-[clamp(0.9rem,7cqw,1.6rem)] leading-none text-ink"
		>
			{text}
		</span>
	{/if}
</div>
