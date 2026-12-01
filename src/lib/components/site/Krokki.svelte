<!--
  Krokki, the StuV mascot (artwork from the StuV Instagram). Pre-rendered sticker poses
  built by scripts/build-mascot.mjs. Use sparingly: at most one per page.
-->
<script lang="ts" module>
	export const POSES = {
		ball: [560, 542],
		bubble: [560, 535],
		cap: [560, 557],
		coffee: [560, 542],
		helmet: [560, 560],
		letter: [560, 533],
		megaphone: [560, 435],
		party: [560, 613],
		peek: [560, 429],
		sign: [560, 503],
		sunglasses: [560, 510],
		ticket: [560, 542]
	} as const;
	export type Pose = keyof typeof POSES;
</script>

<script lang="ts">
	import { cn } from '#lib/utils.ts';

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
