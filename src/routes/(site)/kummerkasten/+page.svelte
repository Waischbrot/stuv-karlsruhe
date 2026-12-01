<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let startedAt = $state(0);
	onMount(() => (startedAt = Date.now()));
	let pending = $state(false);
</script>

<svelte:head><title>Kummerkasten | StuV Karlsruhe</title></svelte:head>

<section class="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 py-12 md:grid-cols-2">
	<div>
		<h1
			class="text-6xl leading-[0.9] font-extrabold tracking-tight uppercase [font-stretch:75%] sm:text-7xl"
		>
			Kummer&shy;kasten
		</h1>
		<p class="mt-6 text-lg">
			Probleme mit Vorlesungen, Organisation oder eine Idee? Schreib uns, gern <strong>
				anonym
			</strong>. Nachrichten liest nur der StuV-Vorsitz.
		</p>
		<p class="mt-6 text-sm text-grey">
			In einer akuten Krise: Telefonseelsorge: <a class="font-bold" href="tel:08001110111">
				0800 111 0 111
			</a> , kostenlos und rund um die Uhr.
		</p>
	</div>

	{#if form?.sent}
		<div class="self-start rounded-[2rem] bg-olive p-8">
			<p class="text-3xl font-extrabold tracking-tight">Danke!</p>
			<p class="mt-2">Deine Nachricht ist angekommen.</p>
		</div>
	{:else}
		<form
			method="POST"
			class="grid gap-4 self-start rounded-[2rem] bg-white p-6 sm:p-8"
			use:enhance={() => {
				pending = true;
				return async ({ update }) => {
					await update({ reset: false });
					pending = false;
				};
			}}
		>
			<input type="hidden" name="t" value={startedAt} />
			<div class="hidden" aria-hidden="true">
				<label>Website <input name="website" tabindex="-1" autocomplete="off" /></label>
			</div>
			<div class="grid gap-2">
				<Label for="subject">Betreff</Label><Input
					id="subject"
					name="subject"
					required
					maxlength={120}
					value={form?.values?.subject ?? ''}
				/>
			</div>
			<div class="grid gap-2">
				<Label for="message">Nachricht</Label><Textarea
					id="message"
					name="message"
					required
					minlength={10}
					maxlength={5000}
					rows={7}
					value={form?.values?.message ?? ''}
				/>
			</div>
			<div class="grid gap-2">
				<Label for="contact">Kontakt <span class="font-normal text-grey">(optional)</span></Label>
				<Input
					id="contact"
					name="contact"
					maxlength={200}
					placeholder="E-Mail oder Insta, falls wir antworten sollen"
					value={form?.values?.contact ?? ''}
				/>
			</div>
			{#if form?.error}<p class="text-sm font-semibold text-destructive" role="alert">
					{form.error}
				</p>{/if}
			<Button type="submit" size="lg" class="h-12 rounded-full text-base" disabled={pending}>
				{pending ? 'Sende …' : 'Abschicken'}
			</Button>
			<p class="text-xs text-grey">
				Wir speichern keine IP-Adresse. Details in der <a class="underline" href="/datenschutz">
					Datenschutzerklärung
				</a>.
			</p>
		</form>
	{/if}
</section>
