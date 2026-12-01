<script lang="ts">
	import LegalPage from '#lib/components/site/LegalPage.svelte';
	import general from '#lib/content/legal/datenschutz.md?raw';
	import site from '#lib/content/legal/datenschutz-ergaenzung.md?raw';
</script>

<LegalPage
	title="Datenschutz"
	source={`${site}\n\n---\n\n${general.replace(/^## Datenschutzerklärung\s*/m, '')}`}
/>
