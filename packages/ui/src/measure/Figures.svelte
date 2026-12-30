<script lang="ts">
	/**
	 * Figures side by side in one strip, a field for each, as many in a row as have
	 * room. The lines between them keep a number with its own words.
	 */
	import type { Snippet } from 'svelte';

	let { class: klass = '', children }: { class?: string; children: Snippet } = $props();
</script>

<div class="vk-figures {klass}">{@render children()}</div>
