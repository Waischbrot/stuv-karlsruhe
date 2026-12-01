<script lang="ts">
	import LegalPage from '#lib/components/site/LegalPage.svelte';
	import text from '#lib/content/legal/impressum.md?raw';
</script>

<LegalPage title="Impressum" source={text.replace(/^## Impressum\s*/m, '')} />
