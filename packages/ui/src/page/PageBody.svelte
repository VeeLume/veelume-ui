<script lang="ts">
	/**
	 * What is under a page's header: it scrolls, and it has the page's inset.
	 *
	 * `cards` lays its children out side by side, as many as have room. Those in the
	 * last row share its width, so there is never a gap. A child that should take the
	 * whole row says so itself (`<Card wide>`).
	 */
	import type { Snippet } from 'svelte';
	import { setFill } from '../card/fill.js';
	import type { Scroller } from '../scroll/index.js';

	let {
		cards = false,
		fill = false,
		scroll = undefined,
		class: klass = '',
		children
	}: {
		cards?: boolean;
		/** The content is as high as the page and scrolls by itself: a table. */
		fill?: boolean;
		/** To move it from outside: `createScroller()`. */
		scroll?: Scroller;
		class?: string;
		children: Snippet;
	} = $props();

	// svelte-ignore state_referenced_locally
	if (cards) setFill('row');
</script>

<div class="min-h-0 flex-1 overflow-y-auto" data-region {@attach scroll?.connect}>
	<div
		class="p-(--pad) {fill ? 'flex h-full min-h-0 flex-col' : ''}
		       {cards ? 'vk-cards gap-(--gap)' : ''} {klass}"
	>
		{@render children()}
	</div>
</div>
