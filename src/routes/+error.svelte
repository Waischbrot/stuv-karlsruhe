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
				<p
					aria-hidden="true"
					class="origin-bottom [transform:rotateX(28deg)] text-[clamp(8rem,38vw,22rem)] leading-[0.8] font-extrabold tracking-[-0.02em] text-red uppercase [font-stretch:75%] select-none [text-shadow:0_0.03em_0_#b30015,0_0.06em_0_#8f0011,0_0.09em_0_#6b000d,0_0.12em_0_#47000a,0_0.15em_0_#240005,0_0.2em_0.12em_rgb(0_0_0/0.25)]"
				>
					404
				</p>
				<Krokki
					pose={pickPose('baustelle', 'cards')}
					class="absolute bottom-[-30%] left-1/2 w-[clamp(10rem,32vw,14rem)] -translate-x-1/2 rotate-2"
				/>
			</div>
			<h1 class="sr-only">Seite nicht gefunden</h1>
			<div class="mt-[clamp(6rem,24vw,10rem)]"></div>
		{:else}
			<Krokki pose={pickPose('pause', 'sign')} text="Kurze Pause" class="w-52 sm:w-64" />
			<p
				class="mt-6 text-7xl leading-none font-extrabold tracking-[-0.02em] text-red uppercase [font-stretch:75%] sm:text-8xl"
			>
				{status}
			</p>
			<h1 class="sr-only">Fehler {status}</h1>
		{/if}

		<p class="mt-6 max-w-md text-lg text-grey">{message}</p>
		{#if notFound}
			<p class="mt-2 font-hand text-2xl text-ink">
				Diese Seite haben wir leider nicht auf der Hand.
			</p>
		{/if}

		<div class="mt-8 flex flex-wrap items-center justify-center gap-3">
			<a
				href="/"
				class="bg-red px-6 py-3 text-sm font-bold tracking-wide text-white uppercase [font-stretch:75%] transition-colors hover:bg-ink"
			>
				Startseite
			</a>
			<a
				href="/posts"
				class="border-2 border-ink px-6 py-3 text-sm font-bold tracking-wide uppercase [font-stretch:75%] transition-colors hover:bg-ink hover:text-white"
			>
				News
			</a>
		</div>
	</div>
</main>
