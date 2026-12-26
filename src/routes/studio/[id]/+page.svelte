<script lang="ts">
	import EntryEditor from '#lib/components/studio/EntryEditor.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.values.title} | Studio</title></svelte:head>
{#key data.id}
	<EntryEditor initial={data.values} navPage={data.navPage} />
{/key}
