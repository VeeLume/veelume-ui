<script lang="ts">
	/** The line a `Card` and a `Section` begin with. */
	import type { Snippet } from 'svelte';
	import ActionButton from '../actions/ActionButton.svelte';
	import type { Action } from '../actions/types.js';

	let {
		title,
		note = undefined,
		action = undefined,
		heading = 'h2',
		end
	}: {
		title: string;
		note?: string;
		action?: Action;
		heading?: 'h2' | 'h3';
		end?: Snippet;
	} = $props();
</script>

<div class="vk-bar flex min-h-(--bar) shrink-0 items-center gap-(--gap) px-(--pad) py-1.5">
	<div class="min-w-0 flex-1 py-1.5">
		<svelte:element this={heading} class="text-sm font-semibold wrap-break-word"
			>{title}</svelte:element
		>
		{#if note}<p class="text-xs text-muted-foreground">{note}</p>{/if}
	</div>
	{#if end}
		{@render end()}
	{:else if action}
		<ActionButton variant="ghost" {action} />
	{/if}
</div>
