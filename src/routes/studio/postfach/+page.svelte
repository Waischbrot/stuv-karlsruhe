<script lang="ts">
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { formatDateTime } from '#lib/content/time.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Postfach | Studio</title></svelte:head>

<h1 class="text-3xl font-extrabold tracking-tight">Kummerkasten</h1>
<p class="mt-1 text-sm text-grey">
	Nachrichten werden nach {data.retentionDays} Tagen automatisch gelöscht. Bitte vertraulich behandeln.
</p>

<ul class="mt-6 grid gap-3">
	{#each data.messages as m (m.id)}
		<li class="rounded-2xl bg-white p-5">
			<div class="flex flex-wrap items-start justify-between gap-2">
				<h2 class="font-extrabold">{m.subject}</h2>
				<span class="text-sm text-grey">{formatDateTime(m.createdAt)}</span>
			</div>
			<p class="mt-2 whitespace-pre-line">{m.message}</p>
			<div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
				<span class="text-grey">{m.contact ? `Kontakt: ${m.contact}` : 'Anonym'}</span>
				<form
					method="POST"
					action="?/delete"
					use:enhance={({ cancel }) => {
						if (!confirm('Nachricht löschen?')) return cancel();
						return async ({ result, update }) => {
							await update();
							if (result.type === 'success') toast.success('Gelöscht');
							else if (result.type === 'failure') toast.error('Löschen fehlgeschlagen');
						};
					}}
				>
					<input type="hidden" name="id" value={m.id} /><Button
						size="sm"
						variant="ghost"
						type="submit"
					>
						Löschen
					</Button>
				</form>
			</div>
		</li>
	{:else}
		<li class="rounded-2xl bg-white p-8 text-center text-grey">Keine Nachrichten.</li>
	{/each}
</ul>
