<script lang="ts">
	import Header from '#lib/components/site/Header.svelte';
	import Footer from '#lib/components/site/Footer.svelte';
	import EditBar from '#lib/components/site/EditBar.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<a
	href="#main"
	class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
>
	Zum Inhalt
</a>
<Header />
<main id="main" class="min-h-[60vh]">
	{@render children()}
</main>
<Footer />
{#if data.user}<EditBar />{/if}
