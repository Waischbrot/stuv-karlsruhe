<!-- Floating toolbar, only rendered for logged-in editors on public pages. -->
<script lang="ts">
	import { page } from '$app/state';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import LayoutIcon from '@lucide/svelte/icons/layout-grid';

	let editId = $derived((page.data as { editId?: string }).editId);
</script>

<div class="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 print:hidden">
	<div
		class="flex items-center gap-1 rounded-full bg-ink p-1.5 text-sm font-semibold text-white shadow-2xl"
	>
		<a href="/studio" class="flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-white/10">
			<LayoutIcon class="size-4" />Studio
		</a>
		{#if editId}
			<a
				href="/studio/{editId}"
				class="flex items-center gap-1.5 rounded-full bg-red px-3 py-2 hover:bg-red/90"
			>
				<PencilIcon class="size-4" />Bearbeiten
			</a>
		{/if}
		<a
			href="/studio/neu"
			class="flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-white/10"
		>
			<PlusIcon class="size-4" />Neu
		</a>
	</div>
</div>
