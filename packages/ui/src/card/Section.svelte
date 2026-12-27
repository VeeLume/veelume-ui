<script lang="ts">
	/**
	 * One group of things in an open record: what a `Card` is on a page, without the
	 * box, since the pane around it is one already. A line parts it from the section
	 * before. It brings its own inset, so the `Surface.PaneBody` around it is `flush`.
	 */
	import type { Snippet } from 'svelte';
	import type { Action } from '../actions/types.js';
	import Head from './Head.svelte';

	let {
		title = undefined,
		note = undefined,
		action = undefined,
		flush = false,
		class: klass = '',
		end,
		children
	}: {
		/** Leave it out for what stands at the top and needs no name. */
		title?: string;
		/** A sentence under the title: what the rows come to. */
		note?: string;
		/** The quiet way on, at the title's end. */
		action?: Action;
		/** For a list or rows, which run from edge to edge. */
		flush?: boolean;
		class?: string;
		/** Something else at the title's end, in place of the action. */
		end?: Snippet;
		children: Snippet;
	} = $props();

	const body = $derived(
		flush ? (title ? 'border-t border-border' : '') : title ? 'px-(--pad) pb-(--pad)' : 'p-(--pad)'
	);
</script>

<section class="min-w-0 border-border text-sm not-first:border-t {klass}">
	{#if title}<Head {title} {note} {action} {end} />{/if}
	<div class="min-w-0 {flush ? '' : 'space-y-(--gap)'} {body}">{@render children()}</div>
</section>
