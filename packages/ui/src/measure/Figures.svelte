<script lang="ts">
	/** Figures side by side, as many in a row as have room. */
	import type { Snippet } from 'svelte';

	let { class: klass = '', children }: { class?: string; children: Snippet } = $props();
</script>

<div class="vk-figures grid gap-x-(--pad) gap-y-(--gap) {klass}">{@render children()}</div>
