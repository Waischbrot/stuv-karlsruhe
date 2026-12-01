<script lang="ts">
	import './layout.css';
	import { Toaster } from '#lib/components/ui/sonner/index.ts';
	import NavProgress from '#lib/components/site/NavProgress.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
	<link rel="icon" href="/icon-512.png" sizes="512x512" type="image/png" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<NavProgress />
{@render children()}
<Toaster position="top-center" richColors />
