<script lang="ts">
	/** The heading of a group that opens and closes: all of it is the button. Internal. */
	import type { Snippet } from 'svelte';
	import Icon from '../icon/Icon.svelte';

	let {
		key,
		open,
		stop = false,
		ontoggle,
		class: klass = '',
		children
	}: {
		/** Its own among the rows, for the arrow keys. */
		key: string;
		open: boolean;
		/** Where Tab comes to in the list. */
		stop?: boolean;
		ontoggle: (from: HTMLElement) => void;
		class?: string;
		children: Snippet;
	} = $props();
</script>

<button
	type="button"
	data-key={key}
	data-open
	aria-expanded={open}
	tabindex={stop ? 0 : -1}
	onclick={(e) => ontoggle(e.currentTarget)}
	class="flex w-full min-w-0 items-center gap-0.5 text-left hover:bg-muted focus-visible:ring-2
	       focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset {klass}"
>
	<Icon icon={open ? 'expand' : 'open'} />
	<span class="min-w-0 flex-1">{@render children()}</span>
</button>
