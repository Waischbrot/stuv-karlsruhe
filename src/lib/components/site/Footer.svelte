<script lang="ts">
	import BrandIcon from './BrandIcon.svelte';
	import { site } from '#lib/site.ts';
	import Logo from './Logo.svelte';
	import Krokki from './Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';

	// Footer croc only once dedicated 'kante' artwork exists (frontal, peeking over an edge).
	const edgePose = pickPose('kante');
</script>

<footer class="relative mt-24 bg-ink text-paper">
	{#if edgePose}
		<Krokki
			pose={edgePose}
			class="pointer-events-none absolute right-6 bottom-full w-28 sm:right-12 sm:w-36"
		/>
	{/if}
	<div class="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-3">
		<Logo light class="h-14" />
		<address class="text-sm leading-relaxed text-paper/80 not-italic">
			{#each site.address as line (line)}{line}<br />{/each}
			<a class="mt-2 inline-block underline-offset-4 hover:underline" href="mailto:{site.email}">
				{site.email}
			</a>
		</address>
		<div class="flex flex-col gap-2 text-sm">
			<a
				class="inline-flex items-center gap-2 hover:text-red"
				href={site.instagram.url}
				rel="noopener noreferrer"
				target="_blank"
			>
				<BrandIcon name="instagram" /> Instagram
			</a>
			<a
				class="inline-flex items-center gap-2 hover:text-red"
				href={site.whatsapp.community}
				rel="noopener noreferrer"
				target="_blank"
			>
				<BrandIcon name="whatsapp" /> WhatsApp-Community
			</a>
			<a class="hover:text-red" href={site.tickets} rel="noopener noreferrer" target="_blank">
				Event-Tickets
			</a>
			<a class="hover:text-red" href="/impressum">Impressum</a>
			<a class="hover:text-red" href="/datenschutz">Datenschutz</a>
		</div>
	</div>
</footer>
