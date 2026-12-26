<script lang="ts">
	import BrandIcon from './BrandIcon.svelte';
	import { legalNav, nav, site } from '#lib/site.ts';
	import Logo from './Logo.svelte';

	const link = 'py-1.5 hover:text-red sm:py-1';
	const external = { rel: 'noopener noreferrer', target: '_blank' };
</script>

<footer class="relative mt-24 bg-ink text-paper">
	<div class="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 lg:grid-cols-4">
		<Logo light class="col-span-2 h-14 lg:col-span-1" />
		<address class="col-span-2 text-sm leading-relaxed text-paper/80 not-italic lg:col-span-1">
			{#each site.address as line (line)}{line}<br />{/each}
			<a class="mt-1 inline-block py-1.5 hover:text-red" href="mailto:{site.email}">
				{site.email}
			</a>
		</address>
		<nav class="flex flex-col items-start text-sm" aria-label="Seiten">
			{#each nav as item (item.href)}
				<a class={link} href={item.href}>{item.label}</a>
			{/each}
		</nav>
		<div class="flex flex-col items-start text-sm">
			<a class="inline-flex items-center gap-2 {link}" href={site.instagram.url} {...external}>
				<BrandIcon name="instagram" /> Instagram
			</a>
			<a class="inline-flex items-center gap-2 {link}" href={site.whatsapp.community} {...external}>
				<BrandIcon name="whatsapp" /> WhatsApp-Community
			</a>
			<a class={link} href={site.tickets} {...external}>Event-Tickets</a>
			<a class={link} href="/links">Alle Links</a>
			{#each legalNav as item (item.href)}
				<a class={link} href={item.href}>{item.label}</a>
			{/each}
		</div>
	</div>
</footer>
