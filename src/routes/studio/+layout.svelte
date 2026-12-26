<script lang="ts">
	import { page } from '$app/state';
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import LogOutIcon from '@lucide/svelte/icons/log-out';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
	let items = $derived([
		{ href: '/studio', label: 'Inhalte' },
		{ href: '/studio/merch', label: 'Merch' },
		{ href: '/studio/sport', label: 'Sport' },
		...(data.user.role === 'admin'
			? [
					{ href: '/studio/postfach', label: 'Postfach' },
					{ href: '/studio/team', label: 'Team' }
				]
			: [])
	]);
	const active = (href: string) =>
		href === '/studio'
			? !/^\/studio\/(team|postfach|merch|sport)/.test(page.url.pathname)
			: page.url.pathname.startsWith(href);
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<div class="min-h-svh bg-cream/50">
	<header class="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
		<!-- Phone: logo and icons on top, tabs in their own row below (wrapping, never scrolling). -->
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 sm:h-14 sm:flex-nowrap sm:py-0"
		>
			<a href="/studio" class="mr-2 flex items-center gap-2 font-extrabold">
				<img src="/logo-stuv.png" alt="" class="h-7 w-auto" /><span class="sr-only">Studio</span>
			</a>
			<nav
				class="order-last -mx-1 flex w-full flex-wrap gap-1 text-sm font-semibold sm:order-none sm:mx-0 sm:w-auto"
			>
				{#each items as item (item.href)}
					<a
						href={item.href}
						aria-current={active(item.href) ? 'page' : undefined}
						class="rounded-full px-3 py-1.5 whitespace-nowrap {active(item.href)
							? 'bg-ink text-white'
							: 'hover:bg-ink/5'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>
			<div class="ml-auto flex items-center gap-1 text-sm">
				<a
					href="/"
					class="grid size-9 place-items-center rounded-full hover:bg-ink/5"
					aria-label="Zur Website"
					title="Zur Website"
				>
					<ExternalLinkIcon class="size-4" />
				</a>
				<form method="POST" action="/logout">
					<button
						class="grid size-9 place-items-center rounded-full text-grey hover:bg-ink/5"
						aria-label="Abmelden"
						title="Abmelden"
					>
						<LogOutIcon class="size-4" />
					</button>
				</form>
			</div>
		</div>
	</header>
	<div class="mx-auto max-w-6xl px-4 py-6">{@render children()}</div>
</div>
