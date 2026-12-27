<script lang="ts">
	/**
	 * One group of things on a page. There is one look, so a page of cards reads
	 * as one page; what stands out does so by its size, never by another card.
	 *
	 * Cards never sit inside cards. `flush` is for a body that brings its own
	 * inset, a list above all: its rows run from edge to edge.
	 */
	import type { Snippet } from 'svelte';
	import type { Action } from '../actions/types.js';
	import { fills } from './fill.js';
	import Head from './Head.svelte';

	let {
		title = undefined,
		note = undefined,
		action = undefined,
		flush = false,
		wide = false,
		heading = 'h2',
		class: klass = '',
		end,
		children
	}: {
		title?: string;
		/** A sentence under the title: what the figures cover, or how old they are. */
		note?: string;
		/** The quiet way on, at the title's end: "All materials". */
		action?: Action;
		flush?: boolean;
		/** The whole row of a page of cards (`<PageBody cards>`). */
		wide?: boolean;
		heading?: 'h2' | 'h3';
		class?: string;
		/** Something else at the title's end, in place of the action: a year, a switch. */
		end?: Snippet;
		children: Snippet;
	} = $props();

	const column = fills() ? 'flex flex-col' : '';
	const body = $derived(
		flush ? (title ? 'border-t border-border' : '') : title ? 'px-(--pad) pb-(--pad)' : 'p-(--pad)'
	);
</script>

<section
	class="flex min-w-0 flex-col rounded-lg border border-border bg-card text-sm text-card-foreground
	       {flush ? 'overflow-hidden' : ''} {wide ? 'vk-wide col-span-full' : ''} {klass}"
>
	{#if title}
		<Head {title} {note} {action} {heading} {end} />
	{/if}
	<div class="min-w-0 flex-1 {column} {body}">{@render children()}</div>
</section>
