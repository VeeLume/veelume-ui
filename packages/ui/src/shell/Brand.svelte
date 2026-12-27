<script lang="ts">
	/**
	 * The first row of the sidebar: the app's name, and at its end what the app wants
	 * in reach everywhere, a bell above all. Folded, only that is left.
	 */
	import type { Snippet } from 'svelte';
	import { peekShellContext } from './context.svelte.js';

	let {
		name,
		showLabels = undefined,
		children
	}: {
		name: string;
		/** Defaults to the shell's decision, as in the footers. */
		showLabels?: boolean;
		/** At the end of the row. */
		children?: Snippet;
	} = $props();

	const shell = peekShellContext();
	const labels = $derived(showLabels ?? shell?.showLabels ?? false);
</script>

<div class="relative flex items-center {labels ? 'w-full' : 'justify-center'}">
	{#if labels}<span class="min-w-0 flex-1 truncate px-3 text-sm font-semibold">{name}</span>{/if}
	{@render children?.()}
</div>
