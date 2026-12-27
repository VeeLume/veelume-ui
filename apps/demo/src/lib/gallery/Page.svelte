<script lang="ts">
	/** One gallery page: what the component is for, then its cases. */
	import type { Snippet } from 'svelte';

	let {
		title,
		intro,
		wide = false,
		children
	}: {
		title: string;
		intro: string;
		/** For what needs more room than reading does: tables. */
		wide?: boolean;
		children: Snippet;
	} = $props();
</script>

<div class="grid min-w-0 gap-6 {wide ? 'max-w-6xl' : 'max-w-3xl'}">
	<div>
		<h1 class="text-base font-semibold">{title}</h1>
		<p class="mt-1 text-sm text-muted-foreground">{intro}</p>
	</div>
	{@render children()}
</div>
