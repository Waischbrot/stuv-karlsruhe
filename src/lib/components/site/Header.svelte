<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { nav, site } from '#lib/site.ts';
	import Logo from './Logo.svelte';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';

	let open = $state(false);
	let header = $state<HTMLElement>();
	let toggle = $state<HTMLButtonElement>();
	let menu = $state<HTMLElement>();
	afterNavigate(() => (open = false));

	function close(refocus = false) {
		open = false;
		if (refocus) toggle?.focus();
	}

	// While the mobile menu is open: lock page scroll, move focus into the menu,
	// close on Escape, on a tap outside the header and when focus leaves it.
	$effect(() => {
		if (!open) return;
		const overflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		menu?.querySelector<HTMLElement>('a')?.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') close(true);
		};
		const onPointer = (e: PointerEvent) => {
			if (!header?.contains(e.target as Node)) close();
		};
		const onFocus = (e: FocusEvent) => {
			if (!header?.contains(e.target as Node)) close();
		};
		document.addEventListener('keydown', onKey);
		document.addEventListener('pointerdown', onPointer);
		document.addEventListener('focusin', onFocus);
		return () => {
			document.body.style.overflow = overflow;
			document.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointer);
			document.removeEventListener('focusin', onFocus);
		};
	});
	const active = (href: string) =>
		page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<header
	bind:this={header}
	class="sticky top-0 z-40 border-b border-ink/5 bg-paper/85 backdrop-blur-md"
>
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
			bind:this={toggle}
			class="grid size-10 place-items-center rounded-full hover:bg-ink/5 lg:hidden"
			aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
			aria-expanded={open}
			aria-controls="mobile-nav"
			onclick={() => (open = !open)}
		>
			{#if open}<XIcon />{:else}<MenuIcon />{/if}
		</button>
	</div>
	{#if open}
		<nav
			bind:this={menu}
			id="mobile-nav"
			class="max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-t border-ink/5 px-4 pt-2 pb-6 lg:hidden"
			aria-label="Mobile Navigation"
		>
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={active(item.href) ? 'page' : undefined}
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
