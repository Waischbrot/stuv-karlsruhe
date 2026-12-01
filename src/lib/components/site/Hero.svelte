<!-- Campus photo with a thin inset frame, centred headline and handwritten notes around it. -->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import type { Snippet } from 'svelte';
	import Croc from './Croc.svelte';

	let { notes }: { notes?: Snippet } = $props();
	const meeting = `${site.meeting.label} · ${site.meeting.room} · ${site.meeting.day} · ${site.meeting.time}`;
</script>

<section
	class="relative isolate flex min-h-[78svh] items-center justify-center overflow-hidden bg-ink px-6 py-24 text-white"
>
	<img
		src="/img/hero-campus.webp"
		alt=""
		class="absolute inset-0 -z-20 size-full object-cover grayscale-[35%]"
		fetchpriority="high"
	/>
	<div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/35 to-black/65"></div>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-4 border border-white/80 sm:inset-8"
	></div>

	<div class="relative max-w-5xl text-center">
		<h1
			class="text-[clamp(2.75rem,10vw,7.5rem)] leading-[0.88] font-extrabold tracking-[-0.015em] uppercase [font-stretch:80%]"
		>
			Wir sind die <span class="text-red">StuV</span> der DHBW Karlsruhe
		</h1>

		<p
			class="mt-8 font-hand text-3xl [text-shadow:0_2px_12px_rgb(0_0_0/0.6)] sm:text-4xl lg:absolute lg:-bottom-24 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2 lg:-rotate-2 lg:whitespace-nowrap"
		>
			<a
				href="/ueber-uns#mitmachen"
				class="underline decoration-white decoration-[3px] underline-offset-8 hover:text-red hover:decoration-red"
			>
				{meeting}
			</a>
		</p>
		<a
			href={site.instagram.url}
			target="_blank"
			rel="noopener noreferrer"
			class="hidden font-hand text-3xl [text-shadow:0_2px_12px_rgb(0_0_0/0.6)] hover:text-red lg:absolute lg:-top-20 lg:right-0 lg:block lg:rotate-6"
		>
			{site.instagram.handle}
		</a>
		<span
			class="hidden font-hand text-3xl [text-shadow:0_2px_12px_rgb(0_0_0/0.6)] lg:absolute lg:-top-16 lg:left-0 lg:block lg:-rotate-6"
		>
			11 Referate, 1 Team
		</span>
		{@render notes?.()}
	</div>

	<Croc animate class="absolute right-10 bottom-6 hidden w-28 lg:block xl:right-16 xl:w-36" />

	<p
		class="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs font-semibold tracking-[0.3em] uppercase opacity-80 sm:bottom-12"
	>
		Erzbergerstraße 121 · Karlsruhe
	</p>
</section>
