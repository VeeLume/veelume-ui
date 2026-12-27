<script lang="ts">
	/**
	 * The menu of what it holds, by the other mouse button, the Menu key or a finger
	 * that stays: a card, a picture, a day of a calendar. The rows of a list have it
	 * through `Surface.List`'s `menu`.
	 *
	 * Nobody can see that it is there, so whatever is in it can be reached another way
	 * as well: from the More button of the thing, or on its page.
	 */
	import type { Snippet } from 'svelte';
	import PointMenu from './PointMenu.svelte';
	import { menuPress } from './press.js';
	import type { Action } from './types.js';

	let {
		title,
		actions,
		class: klass = '',
		children
	}: {
		/** Names the thing, above its actions on a phone and to a screen reader. */
		title: string;
		actions: readonly Action[];
		class?: string;
		children: Snippet;
	} = $props();

	let menu = $state<PointMenu>();
</script>

<div class={klass} {@attach menuPress((at) => menu?.open(actions, title, at) ?? false)}>
	{@render children()}
</div>
<PointMenu bind:this={menu} />
