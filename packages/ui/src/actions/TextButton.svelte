<script lang="ts">
	/** An action small enough to stand in a line of text. */
	import type { Snippet } from 'svelte';

	let {
		onclick,
		disabled = false,
		children
	}: { onclick: () => void; disabled?: boolean; children: Snippet } = $props();
</script>

<button
	type="button"
	{disabled}
	class="vk-control shrink-0 rounded-sm font-medium text-primary underline-offset-2 hover:underline
	       focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none
	       disabled:pointer-events-none disabled:opacity-50"
	{onclick}>{@render children()}</button
>
