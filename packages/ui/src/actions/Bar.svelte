<script lang="ts">
	/**
	 * The bar at the top of a list, a record or a page: one height, one inset, so
	 * nothing shifts when you move between them. A control sits centred in it with
	 * the same space above, below and beside it, and a title lines up with the
	 * page's content under it (`.vk-bar` in styles.css).
	 */
	import type { Snippet } from 'svelte';

	let {
		line = true,
		element = $bindable(null),
		class: klass = '',
		children
	}: {
		/** The line under it. Off when a second row belongs to the same header. */
		line?: boolean;
		/** The bar itself. */
		element?: HTMLElement | null;
		class?: string;
		children: Snippet;
	} = $props();
</script>

<header
	bind:this={element}
	class="vk-bar flex h-(--bar) shrink-0 items-center gap-2 px-(--pad) {line
		? 'border-b border-border'
		: ''} {klass}"
>
	{@render children()}
</header>
