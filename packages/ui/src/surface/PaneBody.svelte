<script lang="ts">
	/**
	 * A pane's scrolling body — the region under a `PageHeader`.
	 *
	 * Separate from `Pane` because not every pane has one: `Compare` manages
	 * its own scroll container (it has to, for the sticky axes), so wrapping it
	 * in a padded scroller would nest two scrollbars. A pane is a card; what
	 * scrolls inside it is a choice.
	 */
	import type { Snippet } from 'svelte';
	import type { Scroller } from '../scroll/index.js';

	let {
		flush = false,
		scroll = undefined,
		class: klass = '',
		children
	}: {
		/** For `Section`s, which bring their own inset. */
		flush?: boolean;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		class?: string;
		children: Snippet;
	} = $props();
</script>

<div
	class="min-h-0 flex-1 overflow-auto {flush ? '' : 'p-(--pad)'} {klass}"
	{@attach scroll?.connect}
>
	{@render children()}
</div>
