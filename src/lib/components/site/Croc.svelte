<!--
  Krokki, the StuV mascot: an upright cartoon crocodile with a big grin.
  Poses: `wave` (default), `helmet` (construction hat), `sign` (holds a sign), `party` (party hat).
  Pure inline SVG, scales from favicon size to hero size.
-->
<script lang="ts">
	type Variant = 'wave' | 'helmet' | 'sign' | 'party' | 'default';
	let {
		variant = 'wave',
		sign,
		class: className = '',
		animate = false
	}: { variant?: Variant; sign?: string; class?: string; animate?: boolean } = $props();

	const holdsSign = $derived(Boolean(sign) && variant !== 'wave' && variant !== 'party');
	const waves = $derived(!holdsSign);
	const signSize = $derived(Math.min(24, 300 / Math.max(6, sign?.length ?? 6)));

	const ink = '#1f4d2b';
	const green = '#3fa34d';
	const dark = '#2f8240';
	const belly = '#f4e7a1';
</script>

<svg
	role="img"
	aria-label="StuV-Krokodil"
	viewBox="0 0 240 260"
	xmlns="http://www.w3.org/2000/svg"
	class="croc {className}"
	class:animate
	stroke={ink}
	stroke-width="3.5"
	stroke-linejoin="round"
	stroke-linecap="round"
>
	<!-- tail -->
	<path
		d="M78 214 C50 222 26 220 14 206 C8 198 14 190 22 196 C34 205 52 204 72 196 Z"
		fill={green}
	/>
	<!-- back spikes -->
	<g fill={dark}>
		<path d="M66 118 L52 112 L60 128 Z" />
		<path d="M60 142 L45 139 L56 154 Z" />
		<path d="M58 168 L43 168 L56 180 Z" />
		<path d="M62 192 L48 196 L62 204 Z" />
	</g>
	<!-- feet -->
	<ellipse cx="92" cy="240" rx="20" ry="10" fill={dark} />
	<ellipse cx="138" cy="240" rx="20" ry="10" fill={dark} />
	<!-- body -->
	<path
		d="M70 118 C54 146 54 206 80 228 C100 242 136 242 152 226 C172 204 170 146 152 118 Z"
		fill={green}
	/>
	<!-- belly -->
	<path
		d="M88 126 C78 152 80 200 96 216 C108 226 128 226 138 214 C152 196 150 150 138 126 Z"
		fill={belly}
	/>
	<g fill="none" stroke-width="2.5" opacity="0.55">
		<path d="M86 152 Q113 160 144 152" />
		<path d="M84 176 Q113 184 146 176" />
		<path d="M88 200 Q113 207 142 200" />
	</g>

	<!-- left arm -->
	{#if holdsSign}
		<path d="M74 150 C60 160 62 176 78 178" fill="none" stroke={ink} stroke-width="12" />
		<path d="M74 150 C60 160 62 176 78 178" fill="none" stroke={green} stroke-width="6" />
	{:else}
		<path d="M74 150 C58 168 62 186 76 190" fill="none" stroke={ink} stroke-width="12" />
		<path d="M74 150 C58 168 62 186 76 190" fill="none" stroke={green} stroke-width="6" />
	{/if}

	<!-- head -->
	<g class="head">
		<!-- lower jaw -->
		<path
			d="M70 104 C78 128 112 136 150 132 C182 128 206 118 214 104 C196 110 160 114 120 112 Z"
			fill={green}
		/>
		<!-- mouth -->
		<path
			d="M84 100 C110 108 170 110 214 102 C206 116 180 124 150 126 C118 128 92 120 84 100 Z"
			fill="#b8323f"
		/>
		<path
			d="M118 120 C130 112 150 112 162 120 C150 126 130 126 118 120 Z"
			fill="#f08ca0"
			stroke-width="2"
		/>
		<!-- teeth -->
		<g fill="#fff" stroke-width="2">
			<path d="M118 104 l6 10 l6 -9 Z" />
			<path d="M142 106 l6 10 l6 -10 Z" />
			<path d="M166 106 l6 9 l6 -10 Z" />
			<path d="M190 104 l5 8 l5 -9 Z" />
		</g>
		<!-- skull + snout -->
		<path
			d="M64 108 C52 78 66 46 100 42 C122 40 140 54 160 60 C186 66 212 66 222 80 C230 92 222 104 208 104 C170 106 126 104 84 102 Z"
			fill={green}
		/>
		<!-- nostrils -->
		<ellipse cx="208" cy="76" rx="3.5" ry="2.5" fill={ink} stroke="none" />
		<ellipse cx="196" cy="74" rx="3.5" ry="2.5" fill={ink} stroke="none" />
		<!-- cheek -->
		<ellipse cx="96" cy="92" rx="10" ry="6" fill="#f59fae" stroke="none" opacity="0.8" />
		<!-- eyes -->
		<g class="eyes">
			<circle cx="88" cy="46" r="20" fill={green} />
			<circle cx="124" cy="44" r="18" fill={green} />
			<circle cx="89" cy="46" r="14" fill="#fff" stroke-width="2.5" />
			<circle cx="125" cy="44" r="12.5" fill="#fff" stroke-width="2.5" />
			<g class="pupils" stroke="none">
				<circle cx="94" cy="48" r="7" fill={ink} />
				<circle cx="129" cy="46" r="6.5" fill={ink} />
				<circle cx="96.5" cy="45" r="2.4" fill="#fff" />
				<circle cx="131.5" cy="43" r="2.2" fill="#fff" />
			</g>
			<path d="M76 24 Q88 16 100 22" fill="none" stroke-width="3" />
			<path d="M114 22 Q126 14 138 20" fill="none" stroke-width="3" />
		</g>

		{#if variant === 'helmet'}
			<g class="hat">
				<path d="M72 22 C70 -12 144 -14 146 18 Z" fill="#ffc72c" />
				<path d="M60 22 L158 16 C164 16 166 24 160 26 L62 30 C56 30 55 22 60 22 Z" fill="#ffb300" />
				<path d="M108 -6 L109 20" fill="none" stroke-width="3" />
			</g>
		{:else if variant === 'party'}
			<g class="hat">
				<path d="M92 26 L112 -14 L128 22 Z" fill="#e2001a" />
				<path d="M98 14 L120 8 M95 22 L124 16" fill="none" stroke="#fff" stroke-width="3" />
				<circle cx="112" cy="-16" r="6" fill="#ffc72c" />
			</g>
		{/if}
	</g>

	<!-- right arm -->
	{#if waves}
		<g class="wave">
			<path d="M150 146 C168 136 178 118 180 102" fill="none" stroke={ink} stroke-width="12" />
			<path d="M150 146 C168 136 178 118 180 102" fill="none" stroke={green} stroke-width="6" />
			<circle cx="181" cy="96" r="9" fill={green} />
		</g>
	{:else}
		<path d="M152 150 C166 160 164 176 150 178" fill="none" stroke={ink} stroke-width="12" />
		<path d="M152 150 C166 160 164 176 150 178" fill="none" stroke={green} stroke-width="6" />
	{/if}

	{#if holdsSign}
		<g class="sign">
			<rect
				x="22"
				y="156"
				width="196"
				height="54"
				rx="5"
				fill="#fffdf5"
				transform="rotate(-4 120 183)"
			/>
			<text
				x="120"
				y="192"
				text-anchor="middle"
				font-family="'Gochi Hand', cursive"
				font-size={signSize}
				fill={ink}
				stroke="none"
				transform="rotate(-4 120 183)"
			>
				{sign}
			</text>
			<circle cx="30" cy="186" r="9" fill={green} />
			<circle cx="210" cy="178" r="9" fill={green} />
		</g>
	{/if}
</svg>

<style>
	.croc {
		overflow: visible;
	}
	@media (prefers-reduced-motion: no-preference) {
		.croc.animate .wave {
			transform-origin: 150px 146px;
			animation: croc-wave 2.4s ease-in-out infinite;
		}
		.croc.animate .head {
			transform-origin: 120px 110px;
			animation: croc-bob 3.2s ease-in-out infinite;
		}
		.croc.animate .pupils {
			animation: croc-blink 5s infinite;
			transform-origin: 110px 46px;
		}
	}
	@keyframes croc-wave {
		0%,
		60%,
		100% {
			transform: rotate(0deg);
		}
		70% {
			transform: rotate(-14deg);
		}
		80% {
			transform: rotate(8deg);
		}
		90% {
			transform: rotate(-10deg);
		}
	}
	@keyframes croc-bob {
		0%,
		100% {
			transform: rotate(0deg);
		}
		50% {
			transform: rotate(-2.5deg);
		}
	}
	@keyframes croc-blink {
		0%,
		94%,
		100% {
			transform: scaleY(1);
		}
		97% {
			transform: scaleY(0.1);
		}
	}
</style>
