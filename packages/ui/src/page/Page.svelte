<script lang="ts">
	/**
	 * A page: its header stays, and what is under it takes the rest of the height and
	 * scrolls by itself. In it a `PageHeader`, then a `PageBody` or a `Surface.Root`.
	 * While its data is on the way, a `Skeleton` around the `PageBody` has that height.
	 */
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div
	class="flex h-full min-h-0 flex-col [&>:has(>.vk-waiting)]:min-h-0 [&>:has(>.vk-waiting)]:flex-1
	       [&>:has(>.vk-waiting)]:overflow-hidden"
>
	{@render children()}
</div>
