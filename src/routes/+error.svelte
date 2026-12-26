<!-- Error page for every status: big 3D number, Krokki peeking out behind it, two ways back. -->
<script lang="ts">
	import { page } from '$app/state';
	import Krokki from '#lib/components/site/Krokki.svelte';
	import { pickPose } from '#lib/content/krokki.ts';

	const status = $derived(page.status);
	const notFound = $derived(status === 404);
	const forbidden = $derived(status === 403);
	const invite = $derived(notFound && page.url.pathname.startsWith('/einladung/'));
	// SvelteKit's own English defaults ("Not Found: /x", "Internal Error") are not shown.
	const custom = $derived.by(() => {
		const text = page.error?.message ?? '';
		return status < 500 &&
			!/^(Not Found|Forbidden|Unauthorized|Bad Request|Internal Error)/.test(text)
			? text
			: '';
	});

	const heading = $derived(
		invite
			? 'Einladung ungültig'
			: forbidden
				? 'Kein Zugriff'
				: notFound
					? 'Seite nicht gefunden'
					: `Fehler ${status}`
	);
	const message = $derived(
		invite
			? custom || 'Dieser Einladungslink wurde schon benutzt oder ist abgelaufen.'
			: forbidden
				? 'Diesen Bereich können nur Admins öffnen.'
				: notFound
					? 'Die Seite, die du suchst, gibt es nicht oder nicht mehr.'
					: custom || 'Bei uns ist gerade etwas schiefgelaufen. Versuch es gleich noch einmal.'
	);
	const note = $derived(
		invite
			? 'Frag im Team nach einem neuen Link.'
			: forbidden
				? 'Frag jemanden mit Admin-Rechten.'
				: notFound
					? 'Ooops, du bist irgendwo falsch abgebogen.'
					: 'Wir bauen hier gerade kurz um.'
	);
	const secondary = $derived(
		invite
			? { href: '/login', label: 'Zum Login', reload: false }
			: forbidden
				? { href: '/studio', label: 'Zum Studio', reload: false }
				: notFound
					? { href: '/posts', label: 'News', reload: false }
					: { href: page.url.pathname, label: 'Nochmal versuchen', reload: true }
	);
</script>

<svelte:head>
	<title>{heading} | StuV Karlsruhe</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main
	class="relative isolate flex min-h-svh flex-col items-center overflow-hidden bg-paper px-6 pt-8 pb-16 text-ink"
>
	<a href="/" class="self-start sm:absolute sm:top-8 sm:left-8" aria-label="Zur Startseite">
		<img src="/logo-stuv.png" alt="StuV Karlsruhe" width="600" height="200" class="h-12 w-auto" />
	</a>

	<div class="my-auto flex w-full max-w-3xl flex-col items-center pt-8 text-center">
		<div class="relative mx-auto mt-6 w-fit [perspective:700px]">
			<Krokki
				pose={pickPose('baustelle', 'helmet')}
				class="absolute bottom-[30%] left-[-20%] w-[40%] -rotate-12"
			/>
			<p
				aria-hidden="true"
				class="relative z-10 mb-[0.2em] origin-bottom [transform:rotateX(28deg)] text-[clamp(8rem,38vw,22rem)] leading-[0.8] font-extrabold tracking-[-0.02em] text-red uppercase [font-stretch:75%] select-none [text-shadow:0_0.03em_0_#b30015,0_0.06em_0_#8f0011,0_0.09em_0_#6b000d,0_0.12em_0_#47000a,0_0.15em_0_#240005,0_0.2em_0.12em_rgb(0_0_0/0.25)]"
			>
				{status}
			</p>
		</div>
		<h1 class="sr-only">{heading}</h1>

		<p class="mt-6 max-w-md text-lg text-grey">{message}</p>
		<p class="mt-2 font-hand text-2xl text-ink">{note}</p>

		<div class="mt-8 flex flex-wrap items-center justify-center gap-3">
			<a
				href="/"
				class="inline-flex w-48 justify-center border-2 border-red bg-red py-3 text-sm font-bold tracking-wide text-white uppercase [font-stretch:75%] transition-colors hover:border-ink hover:bg-ink"
			>
				Startseite
			</a>
			<a
				href={secondary.href}
				class="inline-flex w-48 justify-center border-2 border-ink py-3 text-sm font-bold tracking-wide uppercase [font-stretch:75%] transition-colors hover:bg-ink hover:text-white"
				data-sveltekit-reload={secondary.reload || undefined}
			>
				{secondary.label}
			</a>
		</div>
	</div>
</main>
