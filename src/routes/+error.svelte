<script lang="ts">
	import { page } from '$app/state';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';

	const status = $derived(page.status);
	const notFound = $derived(status === 404);
	const message = $derived(
		notFound
			? 'Die Seite, die du suchst, gibt es nicht oder nicht mehr.'
			: 'Bei uns ist gerade etwas schiefgelaufen. Versuch es gleich noch einmal.'
	);
</script>

<svelte:head>
	<title>{notFound ? 'Seite nicht gefunden' : 'Kurze Pause'} · StuV Karlsruhe</title>
</svelte:head>

<main
	class="relative isolate flex min-h-svh flex-col items-center overflow-hidden bg-paper px-6 pt-8 pb-16 text-ink"
>
	<a href="/" class="self-start sm:absolute sm:top-8 sm:left-8" aria-label="Zur Startseite">
		<img src="/logo-stuv.png" alt="StuV Karlsruhe" class="h-12 w-auto" />
	</a>

	<div class="my-auto flex w-full max-w-3xl flex-col items-center pt-8 text-center">
		{#if notFound}
			<div class="relative mt-6 w-full [perspective:700px]">
				<Krokki
					pose={pickPose('baustelle', 'helmet')}
					class="mx-auto -mb-[clamp(1.5rem,6vw,3.5rem)] w-[clamp(7rem,26vw,12rem)] -rotate-3"
				/>
				<p
					aria-hidden="true"
					class="relative z-10 mb-[0.2em] origin-bottom [transform:rotateX(28deg)] text-[clamp(8rem,38vw,22rem)] leading-[0.8] font-extrabold tracking-[-0.02em] text-red uppercase [font-stretch:75%] select-none [text-shadow:0_0.03em_0_#b30015,0_0.06em_0_#8f0011,0_0.09em_0_#6b000d,0_0.12em_0_#47000a,0_0.15em_0_#240005,0_0.2em_0.12em_rgb(0_0_0/0.25)]"
				>
					404
				</p>
			</div>
			<h1 class="sr-only">Seite nicht gefunden</h1>
		{:else}
			<p
				class="mt-6 text-7xl leading-none font-extrabold tracking-[-0.02em] text-red uppercase [font-stretch:75%] sm:text-8xl"
			>
				{status}
			</p>
			<h1 class="sr-only">Fehler {status}</h1>
		{/if}

		<p class="mt-6 max-w-md text-lg text-grey">{message}</p>
		{#if notFound}
			<p class="mt-2 font-hand text-2xl text-ink">Ooops, du bist irgendwo falsch abgebogen.</p>
		{/if}

		<div class="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
			<a href="/" class="font-hand text-3xl text-red hover:underline">zur Startseite</a>
			<a href="/posts" class="font-hand text-3xl text-red hover:underline">alle News ansehen</a>
		</div>
	</div>
</main>
