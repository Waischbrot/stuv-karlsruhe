<script lang="ts">
	import EntryEditor from '#lib/components/studio/EntryEditor.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head><title>Neu | Studio</title></svelte:head>
<EntryEditor initial={data.values} isNew />
