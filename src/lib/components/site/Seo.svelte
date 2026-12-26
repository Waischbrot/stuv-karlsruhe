<!--
  Title, description, canonical URL, link previews (Open Graph, WhatsApp, Discord, X)
  and schema.org data for Google. Use once per public page instead of a bare <title>.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	type EventInfo = {
		startsAt: Date;
		endsAt: Date | null;
		location: string;
		ticketUrl: string | null;
	};
	type Props = {
		/** Page title without the site name. Omit on the home page. */
		title?: string;
		description?: string;
		/** Path or absolute URL of a preview image (1200×630 works best). */
		image?: string;
		type?: 'website' | 'article';
		published?: Date | null;
		event?: EventInfo;
		/** Extra schema.org objects (e.g. Organization on the home page). */
		schema?: Record<string, unknown>[];
	};
	let {
		title,
		description = site.description,
		image,
		type = 'website',
		published = null,
		event,
		schema = []
	}: Props = $props();

	/** From `ORIGIN` via the root layout, so canonical URLs never depend on the Host header. */
	let origin = $derived((page.data.origin as string | undefined) ?? page.url.origin);
	let url = $derived(origin + page.url.pathname);
	let fullTitle = $derived(title ? `${title} | ${site.name}` : `${site.name} | ${site.tagline}`);
	let desc = $derived((description || site.description).slice(0, 200));
	/** Uploaded images are WebP; link previews get a 1200×630 JPEG that every app can show. */
	let img = $derived.by(() => {
		if (!image) return `${origin}/og.jpg`;
		const media = /^\/media\/([0-9a-f-]+)$/i.exec(image);
		if (media) return `${origin}/media/${media[1]}/og.jpg`;
		return image.startsWith('/') ? origin + image : image;
	});

	let jsonLd = $derived.by(() => {
		const items: Record<string, unknown>[] = [...schema];
		if (event) {
			items.push({
				'@context': 'https://schema.org',
				'@type': 'Event',
				name: title,
				description: desc,
				url,
				image: [img],
				startDate: event.startsAt.toISOString(),
				...(event.endsAt && { endDate: event.endsAt.toISOString() }),
				eventStatus: 'https://schema.org/EventScheduled',
				eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
				location: {
					'@type': 'Place',
					name: event.location || 'DHBW Karlsruhe',
					address: event.location
						? `${event.location}, Karlsruhe`
						: site.address.slice(1).join(', ')
				},
				organizer: { '@type': 'Organization', name: site.longName, url: origin },
				...(event.ticketUrl && {
					offers: {
						'@type': 'Offer',
						url: event.ticketUrl,
						availability: 'https://schema.org/InStock'
					}
				})
			});
		} else if (type === 'article') {
			items.push({
				'@context': 'https://schema.org',
				'@type': 'NewsArticle',
				headline: title,
				description: desc,
				url,
				image: [img],
				...(published && { datePublished: published.toISOString() }),
				publisher: { '@type': 'Organization', name: site.longName, url: origin }
			});
		}
		// `<` is escaped so text from the DB can never close the script tag.
		return items.map((i) => JSON.stringify(i).replace(/</g, '\\u003c'));
	});
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:locale" content="de_DE" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title ?? site.name} />
	<meta property="og:description" content={desc} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={img} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={title ?? site.name} />
	{#if published}<meta property="article:published_time" content={published.toISOString()} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
	{#each jsonLd as json, i (i)}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON with < escaped -->
		{@html `<script type="application/ld+json">${json}</script>`}
	{/each}
</svelte:head>
