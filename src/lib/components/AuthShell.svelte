<script lang="ts">
	import type { Snippet } from 'svelte';
	import Logo from './site/Logo.svelte';
	import Krokki from './site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title} | StuV Karlsruhe</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="grid min-h-svh place-items-center bg-red px-4 py-10">
	<div class="relative w-full max-w-sm">
		<Krokki
			pose={pickPose('kaffee', 'coffee')}
			class="absolute -top-24 -right-4 z-10 w-28 rotate-6"
		/>
		<div class="w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-2xl sm:p-8">
			<a href="/" class="mb-6 inline-block"><Logo class="h-10" /></a>
			<h1 class="mb-6 text-3xl font-extrabold tracking-tight">{title}</h1>
			{@render children()}
		</div>
	</div>
</main>
