<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import { links, studyLinks } from '#lib/site.ts';
	import Logo from '#lib/components/site/Logo.svelte';
</script>

<Seo title="Links" description="Alle wichtigen Links der StuV Karlsruhe auf einen Blick." />

<section class="mx-auto max-w-md px-4 py-12 text-center">
	<h1 class="sr-only">Links</h1>
	<Logo class="mx-auto h-16" />
	<ul class="mt-8 grid gap-3">
		{#each links as link (link.href)}
			{@const external = link.href.startsWith('http')}
			<li>
				<a
					href={link.href}
					target={external ? '_blank' : undefined}
					rel={external ? 'noopener noreferrer' : undefined}
					class="block rounded-full bg-white px-6 py-4 font-bold shadow-sm transition hover:-translate-y-0.5 hover:bg-red hover:text-white"
				>
					{link.label}
				</a>
			</li>
		{/each}
	</ul>
	<p class="mt-10 font-hand text-2xl text-red">fürs Studium</p>
	<ul class="mt-2 flex flex-wrap justify-center gap-x-5 font-semibold">
		{#each studyLinks as link (link.href)}
			<li>
				<a
					href={link.href}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex min-h-11 items-center hover:text-red"
				>
					{link.label} ↗
				</a>
			</li>
		{/each}
	</ul>
</section>
