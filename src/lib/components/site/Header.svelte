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
		<nav class="hidden items-center gap-5 lg:flex xl:gap-6" aria-label="Hauptnavigation">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={active(item.href) ? 'page' : undefined}
					class="relative py-2 text-sm font-semibold after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-red after:transition-transform after:duration-150 hover:after:scale-x-100 aria-[current=page]:text-red aria-[current=page]:after:scale-x-100"
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<button
			class="grid size-10 place-items-center rounded-full hover:bg-ink/5 lg:hidden"
			aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
			aria-expanded={open}
			onclick={() => (open = !open)}
		>
			{#if open}<XIcon />{:else}<MenuIcon />{/if}
		</button>
	</div>
	{#if open}
		<nav class="border-t border-ink/5 px-4 pt-2 pb-6 lg:hidden" aria-label="Mobile Navigation">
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
