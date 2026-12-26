<script lang="ts">
	import Seo from '#lib/components/site/Seo.svelte';
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import LockIcon from '@lucide/svelte/icons/lock';
	import MessageCircleIcon from '@lucide/svelte/icons/message-circle';
	import PaperStack from '#lib/components/site/PaperStack.svelte';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let startedAt = $state(0);
	onMount(() => (startedAt = Date.now()));
	let pending = $state(false);

	const promises = [
		{
			icon: EyeOffIcon,
			title: 'Anonym, wenn du willst',
			text: 'Name und Kontakt sind freiwillig.'
		},
		{ icon: LockIcon, title: 'Vertraulich', text: 'Nur der StuV-Vorsitz liest deine Nachricht.' },
		{
			icon: MessageCircleIcon,
			title: 'Wir kümmern uns',
			text: 'Mit Kontakt melden wir uns bei dir.'
		}
	];
	const field =
		'w-full border-0 border-b-2 border-ink/15 bg-transparent px-0 py-2 text-lg outline-none placeholder:text-grey/60 focus:border-red';
</script>

<Seo
	title="Kummerkasten"
	description="Schick der StuV der DHBW Karlsruhe anonym ein Problem, eine Idee oder Kritik. Wir kümmern uns."
/>

<header class="mx-auto max-w-3xl px-4 pt-14 text-center">
	<h1 class="text-6xl leading-[0.88] font-extrabold uppercase [font-stretch:75%] sm:text-8xl">
		Kummerkasten
	</h1>
	<p class="mt-3 font-hand text-3xl text-red">Wir hören zu.</p>
	<p class="mx-auto mt-6 max-w-xl text-lg">
		Ärger in der Vorlesung, Probleme im Kurs oder einfach eine Idee, wie es besser laufen könnte? Du
		musst das nicht allein klären. Schreib uns, kein Anliegen ist zu klein.
	</p>
</header>

<ul class="mx-auto mt-12 grid max-w-4xl gap-8 px-4 text-center sm:grid-cols-3">
	{#each promises as p (p.title)}
		<li>
			<p.icon class="mx-auto size-8 text-red" />
			<p class="mt-3 text-xl font-extrabold">{p.title}</p>
			<p class="mt-1 text-grey">{p.text}</p>
		</li>
	{/each}
</ul>

<!-- Clip the tilted paper sheets so they never widen the page on phones. -->
<section class="relative mx-auto mt-16 max-w-2xl overflow-x-clip px-4 pb-8 lg:overflow-x-visible">
	<Krokki
		pose={pickPose('brief', 'letter')}
		class="z-10 -mb-4 ml-auto w-24 rotate-3 sm:w-32 lg:absolute lg:-top-24 lg:-right-20 lg:mb-0 lg:w-40"
	/>
	<PaperStack class="rotate-[-0.6deg]">
		{#if form?.sent}
			<p class="font-hand text-4xl text-red">Danke, dass du uns schreibst.</p>
			<p class="mt-3 text-lg">
				Deine Nachricht ist angekommen. Wenn du einen Kontakt angegeben hast, melden wir uns.
			</p>
			<a href="/" class="mt-6 inline-block font-bold underline underline-offset-4 hover:text-red">
				Zur Startseite
			</a>
		{:else}
			<form
				method="POST"
				class="grid gap-6"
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

				<p class="font-hand text-3xl">Liebe StuV,</p>
				<label class="grid gap-1">
					<span class="text-sm font-semibold text-grey">Worum geht es?</span>
					<input
						name="subject"
						required
						maxlength={120}
						class={field}
						placeholder="z. B. Klausurtermine im 3. Semester"
						value={form?.values?.subject ?? ''}
					/>
				</label>
				<label class="grid gap-1">
					<span class="text-sm font-semibold text-grey">Deine Nachricht</span>
					<textarea
						name="message"
						required
						minlength={10}
						maxlength={5000}
						rows={7}
						class="{field} resize-y leading-relaxed"
						placeholder="Schreib einfach drauf los.">{form?.values?.message ?? ''}</textarea
					>
				</label>
				<label class="grid gap-1">
					<span class="text-sm font-semibold text-grey">
						Kontakt, falls wir antworten sollen (optional)
					</span>
					<input
						name="contact"
						maxlength={200}
						class={field}
						placeholder="E-Mail oder Instagram"
						value={form?.values?.contact ?? ''}
					/>
				</label>
				{#if form?.error}
					<p class="text-sm font-semibold text-destructive" role="alert">{form.error}</p>
				{/if}
				<div class="flex flex-wrap items-center justify-between gap-4">
					<p class="font-hand text-2xl text-grey">deine Nachricht bleibt bei uns</p>
					<button
						type="submit"
						disabled={pending}
						class="bg-red px-8 py-3.5 font-bold text-white transition hover:bg-ink disabled:opacity-60"
					>
						{pending ? 'Wird gesendet …' : 'Abschicken'}
					</button>
				</div>
			</form>
		{/if}
	</PaperStack>
</section>

<p class="mx-auto max-w-2xl px-4 pb-4 text-center text-sm text-grey">
	Wir speichern keine IP-Adresse, Nachrichten werden nach 180 Tagen gelöscht. Mehr in der
	<a class="underline" href="/datenschutz">Datenschutzerklärung</a>. In einer akuten Krise erreichst
	du die Telefonseelsorge kostenlos und rund um die Uhr unter
	<a class="font-bold text-ink" href="tel:08001110111">0800 111 0 111</a>.
</p>
