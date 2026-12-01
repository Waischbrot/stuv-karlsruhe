<script lang="ts">
	import { enhance } from '$app/forms';
	import AuthShell from '#lib/components/AuthShell.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<AuthShell title="Studio-Login">
	<form method="POST" use:enhance class="grid gap-4">
		<div class="grid gap-2">
			<Label for="email">E-Mail</Label><Input
				id="email"
				name="email"
				type="email"
				autocomplete="username"
				required
				value={form?.email ?? ''}
			/>
		</div>
		<div class="grid gap-2">
			<Label for="password">Passwort</Label><Input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
			/>
		</div>
		{#if form?.error}<p class="text-sm font-semibold text-destructive" role="alert">
				{form.error}
			</p>{/if}
		<Button type="submit" size="lg" class="h-11 rounded-full">Anmelden</Button>
		<p class="text-xs text-grey">Kein Zugang? Frag eine*n Admin nach einer Einladung.</p>
	</form>
</AuthShell>
