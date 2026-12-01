<script lang="ts">
	import { links } from '#lib/site.ts';
	import Logo from '#lib/components/site/Logo.svelte';
</script>

<svelte:head><title>Links | StuV Karlsruhe</title></svelte:head>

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
</section>
