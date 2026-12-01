<script lang="ts">
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { formatDate } from '#lib/content/time.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const roleLabel = (r: string | null | undefined) => (r === 'admin' ? 'Admin' : 'Redaktion');

	async function copy(link: string) {
		await navigator.clipboard.writeText(link);
		toast.success('Link kopiert');
	}
</script>

<svelte:head><title>Team | Studio</title></svelte:head>

<h1 class="text-3xl font-extrabold tracking-tight">Team</h1>

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Einladen</h2>
	<p class="mt-1 text-sm text-grey">
		Erzeugt einen Link, gültig für 7 Tage und nur einmal nutzbar. Schick ihn der Person direkt.
	</p>
	<form
		method="POST"
		action="?/invite"
		use:enhance
		class="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
	>
		<div class="grid gap-2">
			<Label for="email">E-Mail</Label><Input id="email" name="email" type="email" required />
		</div>
		<select name="role" class="h-9 rounded-md border bg-white px-3 text-sm" aria-label="Rolle">
			<option value="user">Redaktion</option>
			<option value="admin">Admin</option>
		</select>
		<Button type="submit">Link erstellen</Button>
	</form>
	{#if form?.link}
		<div class="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-cream p-3">
			<code class="min-w-0 flex-1 truncate text-sm">{form.link}</code>
			<Button size="sm" variant="secondary" onclick={() => copy(form.link)}>Kopieren</Button>
		</div>
	{/if}
	{#if form?.error}<p class="mt-3 text-sm font-semibold text-destructive">{form.error}</p>{/if}
</section>

{#if data.invites.length}
	<section class="mt-6 rounded-2xl bg-white p-5">
		<h2 class="font-extrabold">Offene Einladungen</h2>
		<ul class="mt-3 divide-y">
			{#each data.invites as i (i.id)}
				<li class="flex items-center gap-3 py-3 text-sm">
					<span class="flex-1">
						{i.email}
						<span class="text-grey">· {roleLabel(i.role)} · bis {formatDate(i.expiresAt)}</span>
					</span>
					<form method="POST" action="?/revoke" use:enhance>
						<input type="hidden" name="id" value={i.id} /><Button
							size="sm"
							variant="ghost"
							type="submit"
						>
							Zurückziehen
						</Button>
					</form>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section class="mt-6 rounded-2xl bg-white p-5">
	<h2 class="font-extrabold">Mitglieder</h2>
	<ul class="mt-3 divide-y">
		{#each data.users as u (u.id)}
			<li class="flex items-center gap-3 py-3 text-sm">
				<span class="flex-1">
					<strong>{u.name}</strong> <span class="text-grey">· {u.email} · {roleLabel(u.role)}</span>
				</span>
				{#if u.id !== data.meId}
					<form
						method="POST"
						action="?/remove"
						use:enhance={({ cancel }) => {
							if (!confirm(`${u.name} entfernen?`)) cancel();
						}}
					>
						<input type="hidden" name="id" value={u.id} /><Button
							size="sm"
							variant="destructive"
							type="submit"
						>
							Entfernen
						</Button>
					</form>
				{/if}
			</li>
		{/each}
	</ul>
</section>
