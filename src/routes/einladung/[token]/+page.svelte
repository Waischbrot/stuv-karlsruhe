<script lang="ts">
	import { enhance } from '$app/forms';
	import AuthShell from '#lib/components/AuthShell.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<AuthShell title="Willkommen im Team">
	<p class="mb-4 text-sm text-grey">Lege dein Passwort für <strong>{data.email}</strong> fest.</p>
	<form method="POST" use:enhance class="grid gap-4">
		<div class="grid gap-2">
			<Label for="name">Dein Name</Label><Input
				id="name"
				name="name"
				autocomplete="name"
				required
				value={form?.name ?? ''}
			/>
		</div>
		<div class="grid gap-2">
			<Label for="password">Passwort (min. 12 Zeichen)</Label><Input
				id="password"
				name="password"
				type="password"
				autocomplete="new-password"
				minlength={12}
				required
			/>
		</div>
		<div class="grid gap-2">
			<Label for="confirm">Passwort wiederholen</Label><Input
				id="confirm"
				name="confirm"
				type="password"
				autocomplete="new-password"
				required
			/>
		</div>
		{#if form?.error}<p class="text-sm font-semibold text-destructive" role="alert">
				{form.error}
			</p>{/if}
		<Button type="submit" size="lg" class="h-11 rounded-full">Konto anlegen</Button>
	</form>
</AuthShell>
