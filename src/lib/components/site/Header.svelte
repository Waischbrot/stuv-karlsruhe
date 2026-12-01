<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { nav, site } from '#lib/site.ts';
	import Logo from './Logo.svelte';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';

	let open = $state(false);
	afterNavigate(() => (open = false));
	const active = (href: string) =>
		page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<header class="sticky top-0 z-40 border-b border-ink/5 bg-paper/85 backdrop-blur-md">
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
		<a href="/" aria-label="{site.name}, Startseite"><Logo class="h-10" /></a>
		<nav class="hidden gap-1 md:flex" aria-label="Hauptnavigation">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					class="rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-ink/5 {active(
						item.href
					)
						? 'bg-ink text-paper hover:bg-ink'
						: ''}"
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<button
			class="grid size-10 place-items-center rounded-full hover:bg-ink/5 md:hidden"
			aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
			aria-expanded={open}
			onclick={() => (open = !open)}
		>
			{#if open}<XIcon />{:else}<MenuIcon />{/if}
		</button>
	</div>
	{#if open}
		<nav class="border-t border-ink/5 px-4 pt-2 pb-6 md:hidden" aria-label="Mobile Navigation">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					class="block py-3 text-3xl font-extrabold tracking-tight {active(item.href)
						? 'text-red'
						: ''}"
				>
					{item.label}
				</a>
			{/each}
		</nav>
	{/if}
</header>
